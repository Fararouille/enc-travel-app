import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { isFavorite, toggleFavorite } from '../utils/favorites';
import { SITE_PATHS, siteUrl } from '../utils/platform';
import { openExternal } from '../utils/external';
import { iconEl } from '../ui/icons';
import type { IconName } from '../ui/icons';
import type { ScreenContext } from '../router';

const SOFT_TIMEOUT_MS = 20000;
const HARD_TIMEOUT_MS = 40000;

const PATH_TITLES: Record<string, string> = {
  '/': 'Accueil ENC Travel',
  [SITE_PATHS.cruises]: 'Croisières sur le Nil',
  [SITE_PATHS.circuits]: 'Circuits & combinés',
  [SITE_PATHS.redSea]: 'Séjours Mer Rouge',
  [SITE_PATHS.diving]: 'Plongée sous-marine',
  [SITE_PATHS.boats]: 'Nos bateaux',
  [SITE_PATHS.quote]: 'Voyages à la carte',
  [SITE_PATHS.contact]: 'Contact',
};

function titleForPath(path: string): string {
  const known = PATH_TITLES[path];
  if (known) return known;
  const last = path.split('/').filter(Boolean).pop();
  if (!last) return 'Voyage en Égypte';
  return last.replace(/-/g, ' ');
}

/**
 * Persistent iframe controller for the Voyages tab.
 * The iframe element survives tab switches (detached = paused, reattached =
 * history preserved). Cross-origin: we track the paths WE command; in-iframe
 * link clicks are the site's own behavior (see DESIGN.md accepted debt).
 */
class VoyagesController {
  private iframe: HTMLIFrameElement | null = null;
  private history: string[] = [];
  private index = -1;
  private currentPath = '/';
  private loading = false;
  private failed = false;
  private commanded = false;
  private timer: number | null = null;

  private favPath: string | null = null;
  private favTitle = '';
  private favUrl = '';
  private isFav = false;

  private skeleton: HTMLElement | null = null;
  private loadingEl: HTMLElement | null = null;
  private loadingNote: HTMLElement | null = null;
  private fallback: HTMLElement | null = null;
  private urlBar: HTMLElement | null = null;
  private backBtn: HTMLButtonElement | null = null;
  private fwdBtn: HTMLButtonElement | null = null;
  private favBtn: HTMLButtonElement | null = null;

  private slow = false;
  private loadErrored = false;

  mount(container: HTMLElement, ctx: ScreenContext): void {
    container.classList.add('screen', 'screen--voyages');
    container.replaceChildren();
    container.append(this.buildToolbar(), this.buildFrame());

    const path = ctx.params.path;
    if (path) {
      this.loadPath(path);
    } else if (!this.iframe || !this.iframe.getAttribute('src')) {
      this.loadPath(this.currentPath);
    } else {
      this.applyVisibility();
      this.updateChrome();
    }
  }

  /* ---------- navigation ---------- */

  private loadPath(path: string): void {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized !== this.currentPath) {
      this.history = this.history.slice(0, this.index + 1);
      this.history.push(normalized);
      this.index = this.history.length - 1;
    }
    this.navigateTo(normalized);
  }

  private navigateTo(path: string): void {
    this.currentPath = path;
    this.commanded = true;
    this.showLoading();
    this.updateChrome();
    this.setIframeSrc(siteUrl(path));
    this.startTimer();
    void this.refreshFavoriteState();
  }

  private back(): void {
    if (this.index > 0) {
      this.index -= 1;
      this.navigateTo(this.history[this.index]);
    }
  }

  private forward(): void {
    if (this.index < this.history.length - 1) {
      this.index += 1;
      this.navigateTo(this.history[this.index]);
    }
  }

  private refresh(): void {
    if (!this.iframe) return;
    this.commanded = true;
    this.showLoading();
    this.startTimer();
    try {
      this.iframe.contentWindow?.location.reload();
    } catch {
      this.setIframeSrc(siteUrl(this.currentPath));
    }
  }

  private openInBrowser(): void {
    void openExternal(siteUrl(this.currentPath));
  }

  /* ---------- iframe lifecycle ---------- */

  private setIframeSrc(url: string): void {
    if (!this.iframe) {
      this.iframe = document.createElement('iframe');
      this.iframe.className = 'voyages-frame__iframe';
      this.iframe.setAttribute('allow', 'geolocation; clipboard-write');
      this.iframe.addEventListener('load', () => this.onLoad());
      this.iframe.addEventListener('error', () => {
        this.loadErrored = true;
      });
    }
    this.iframe.src = url;
  }

  private onLoad(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    // Always recover: `error` can fire spuriously on redirects (ERR_ABORTED)
    // while the page then loads fine. The soft timer is the real failure gate.
    this.commanded = false;
    this.loadErrored = false;
    this.slow = false;
    this.failed = false;
    this.hideLoading();
    this.updateChrome();
  }

  private startTimer(): void {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.slow = false;
    this.loadErrored = false;
    this.updateLoadingNote(false);
    this.timer = window.setTimeout(() => {
      this.timer = null;
      if (!this.commanded) return;
      if (this.loadErrored) {
        // Real network failure (DNS/connection): fail fast to the fallback.
        this.commanded = false;
        this.showFallback();
        return;
      }
      // Site is slow but alive — keep the spinner, reassure the user,
      // and give it one more generous window before giving up.
      this.slow = true;
      this.updateLoadingNote(true);
      this.timer = window.setTimeout(() => {
        this.timer = null;
        if (!this.commanded) return;
        this.commanded = false;
        this.showFallback();
      }, HARD_TIMEOUT_MS);
    }, SOFT_TIMEOUT_MS);
  }

  /* ---------- visibility ---------- */

  private showLoading(): void {
    this.loading = true;
    this.failed = false;
    if (this.skeleton) this.skeleton.hidden = false;
    if (this.loadingEl) this.loadingEl.hidden = false;
    if (this.fallback) this.fallback.hidden = true;
    if (this.iframe) this.iframe.classList.add('is-hidden');
    this.updateLoadingNote(this.slow);
  }

  private updateLoadingNote(slow: boolean): void {
    if (!this.loadingNote) return;
    this.loadingNote.textContent = slow
      ? 'Le site met un moment à répondre… Merci de patienter.'
      : 'Chargement en cours…';
  }

  private hideLoading(): void {
    this.loading = false;
    if (this.skeleton) this.skeleton.hidden = true;
    if (this.loadingEl) this.loadingEl.hidden = true;
    if (this.fallback) this.fallback.hidden = true;
    if (this.iframe) this.iframe.classList.remove('is-hidden');
  }

  private showFallback(): void {
    this.loading = false;
    this.failed = true;
    if (this.skeleton) this.skeleton.hidden = true;
    if (this.loadingEl) this.loadingEl.hidden = true;
    if (this.fallback) this.fallback.hidden = false;
    if (this.iframe) this.iframe.classList.add('is-hidden');
  }

  private applyVisibility(): void {
    if (this.failed) {
      this.showFallback();
    } else if (this.loading) {
      this.showLoading();
    } else {
      this.hideLoading();
    }
  }

  /* ---------- favorites ---------- */

  private async refreshFavoriteState(): Promise<void> {
    this.favPath = this.currentPath;
    this.favTitle = titleForPath(this.currentPath);
    this.favUrl = siteUrl(this.currentPath);
    this.isFav = await isFavorite(this.favPath);
    this.updateFavButton();
  }

  private async toggleFav(): Promise<void> {
    if (!this.favPath) return;
    this.isFav = await toggleFavorite({
      id: this.favPath,
      title: this.favTitle,
      url: this.favUrl,
    });
    void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    this.updateFavButton();
  }

  /* ---------- chrome ---------- */

  private updateChrome(): void {
    if (this.urlBar) this.urlBar.textContent = `enc-travel.fr${this.currentPath}`;
    if (this.backBtn) this.backBtn.disabled = this.index <= 0;
    if (this.fwdBtn) this.fwdBtn.disabled = this.index >= this.history.length - 1;
    this.updateFavButton();
  }

  private updateFavButton(): void {
    if (!this.favBtn) return;
    this.favBtn.classList.toggle('is-active', this.isFav);
    this.favBtn.setAttribute('aria-pressed', String(this.isFav));
    this.favBtn.setAttribute(
      'aria-label',
      this.isFav ? 'Retirer des favoris' : 'Ajouter aux favoris',
    );
  }

  /* ---------- DOM ---------- */

  private buildToolbar(): HTMLElement {
    const toolbar = document.createElement('div');
    toolbar.className = 'voyages-toolbar';

    this.backBtn = this.toolButton('chevron-left', 'Page précédente', () => this.back());
    this.fwdBtn = this.toolButton('chevron-right', 'Page suivante', () => this.forward());

    this.urlBar = document.createElement('div');
    this.urlBar.className = 'voyages-urlbar';
    this.urlBar.setAttribute('aria-live', 'polite');

    const refreshBtn = this.toolButton('refresh', 'Actualiser la page', () => this.refresh());
    this.favBtn = this.toolButton('heart', 'Ajouter aux favoris', () => {
      void this.toggleFav();
    });
    const externalBtn = this.toolButton('external-link', 'Ouvrir dans le navigateur', () =>
      this.openInBrowser(),
    );

    toolbar.append(this.backBtn, this.fwdBtn, this.urlBar, refreshBtn, this.favBtn, externalBtn);
    return toolbar;
  }

  private toolButton(icon: IconName, label: string, onClick: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'voyages-toolbar__btn';
    btn.setAttribute('aria-label', label);
    btn.append(iconEl(icon));
    btn.addEventListener('click', () => {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      onClick();
    });
    return btn;
  }

  private buildFrame(): HTMLElement {
    const frame = document.createElement('div');
    frame.className = 'voyages-frame';

    this.skeleton = document.createElement('div');
    this.skeleton.className = 'voyages-skeleton';
    this.skeleton.setAttribute('aria-hidden', 'true');
    this.skeleton.append(
      skeletonBlock('voyages-skeleton__block voyages-skeleton__block--hero'),
      skeletonBlock('voyages-skeleton__block voyages-skeleton__block--line'),
      skeletonBlock('voyages-skeleton__block voyages-skeleton__block--line-short'),
    );
    const grid = document.createElement('div');
    grid.className = 'voyages-skeleton__grid';
    grid.append(
      skeletonBlock('voyages-skeleton__card'),
      skeletonBlock('voyages-skeleton__card'),
      skeletonBlock('voyages-skeleton__card'),
      skeletonBlock('voyages-skeleton__card'),
    );
    this.skeleton.append(grid);

    this.fallback = this.buildFallback();
    this.fallback.hidden = true;

    this.loadingEl = document.createElement('div');
    this.loadingEl.className = 'voyages-loading';
    this.loadingEl.hidden = false;

    const spinner = document.createElement('div');
    spinner.className = 'voyages-loading__spinner';
    spinner.setAttribute('aria-hidden', 'true');

    this.loadingNote = document.createElement('p');
    this.loadingNote.className = 'voyages-loading__note';
    this.loadingNote.setAttribute('aria-live', 'polite');
    this.updateLoadingNote(false);

    this.loadingEl.append(spinner, this.loadingNote);

    if (!this.iframe) {
      this.iframe = document.createElement('iframe');
      this.iframe.className = 'voyages-frame__iframe';
      this.iframe.setAttribute('allow', 'geolocation; clipboard-write');
      this.iframe.addEventListener('load', () => this.onLoad());
      this.iframe.addEventListener('error', () => {
        this.loadErrored = true;
      });
    }

    frame.append(this.skeleton, this.loadingEl, this.fallback, this.iframe);
    return frame;
  }

  private buildFallback(): HTMLElement {
    const fallback = document.createElement('div');
    fallback.className = 'voyages-fallback';

    const icon = iconEl('globe', 'voyages-fallback__icon');

    const title = document.createElement('h3');
    title.textContent = 'Impossible de charger la page';

    const text = document.createElement('p');
    text.textContent =
      'La connexion a peut-être été interrompue. Ouvrez la page dans votre navigateur.';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn btn--gold';
    openBtn.textContent = 'Ouvrir dans le navigateur';
    openBtn.addEventListener('click', () => this.openInBrowser());

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn--ghost';
    retryBtn.textContent = 'Réessayer';
    retryBtn.addEventListener('click', () => this.navigateTo(this.currentPath));

    fallback.append(icon, title, text, openBtn, retryBtn);
    return fallback;
  }
}

function skeletonBlock(className: string): HTMLElement {
  const block = document.createElement('div');
  block.className = className;
  return block;
}

const voyagesController = new VoyagesController();

export function createVoyagesScreen(ctx: ScreenContext): HTMLElement {
  const screen = document.createElement('div');
  voyagesController.mount(screen, ctx);
  return screen;
}