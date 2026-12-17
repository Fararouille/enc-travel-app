import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { listFavorites, removeFavorite } from '../utils/favorites';
import type { Favorite } from '../utils/favorites';
import { SITE_BASE } from '../utils/platform';
import { openExternal } from '../utils/external';
import { iconEl } from '../ui/icons';
import type { ScreenContext } from '../router';

const SWIPE_REVEAL_PX = 72;
const SWIPE_SNAP_PX = 48;

export function createFavorisScreen(ctx: ScreenContext): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';
  void render(screen, ctx);
  return screen;
}

async function render(screen: HTMLElement, ctx: ScreenContext): Promise<void> {
  const items = await listFavorites();
  screen.replaceChildren();

  if (items.length === 0) {
    screen.append(createEmptyState(ctx));
    return;
  }

  const list = document.createElement('ul');
  list.className = 'fav-list';
  for (const fav of items) {
    list.append(createFavRow(fav, ctx, () => void render(screen, ctx)));
  }
  screen.append(list);
}

function createFavRow(fav: Favorite, ctx: ScreenContext, onRemoved: () => void): HTMLElement {
  const li = document.createElement('li');
  li.className = 'fav-row';

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'fav-row__remove';
  removeBtn.setAttribute('aria-label', `Retirer ${fav.title} des favoris`);
  removeBtn.append(iconEl('trash'));
  removeBtn.addEventListener('click', () => void remove(fav, onRemoved));

  const content = document.createElement('button');
  content.type = 'button';
  content.className = 'fav-row__content';
  content.setAttribute('aria-label', `Ouvrir ${fav.title}`);

  const title = document.createElement('span');
  title.className = 'fav-row__title';
  title.textContent = fav.title;

  const url = document.createElement('span');
  url.className = 'fav-row__url';
  url.textContent = fav.url;

  const date = document.createElement('span');
  date.className = 'fav-row__date';
  date.textContent = `Ajouté le ${new Date(fav.addedAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })}`;

  content.append(title, url, date);
  content.addEventListener('click', () => openFavorite(fav, ctx));

  li.append(removeBtn, content);
  attachSwipe(content, () => void remove(fav, onRemoved));
  return li;
}

function attachSwipe(content: HTMLElement, onSwipeRemove: () => void): void {
  let startX = 0;
  let currentX = 0;
  let dragging = false;

  content.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      currentX = 0;
      dragging = true;
      content.classList.add('is-swiping');
    },
    { passive: true },
  );

  content.addEventListener(
    'touchmove',
    (e) => {
      if (!dragging) return;
      currentX = e.touches[0].clientX - startX;
      if (currentX < 0) {
        content.style.transform = `translateX(${Math.max(currentX, -SWIPE_REVEAL_PX)}px)`;
      }
    },
    { passive: true },
  );

  content.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    content.classList.remove('is-swiping');
    if (currentX <= -SWIPE_REVEAL_PX) {
      content.classList.add('is-removing');
      window.setTimeout(onSwipeRemove, 240);
    } else if (currentX <= -SWIPE_SNAP_PX) {
      content.style.transform = `translateX(-${SWIPE_REVEAL_PX}px)`;
    } else {
      content.style.transform = '';
    }
    currentX = 0;
  });
}

async function remove(fav: Favorite, onRemoved: () => void): Promise<void> {
  void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
  await removeFavorite(fav.id);
  onRemoved();
}

function openFavorite(fav: Favorite, ctx: ScreenContext): void {
  if (fav.url.startsWith(SITE_BASE)) {
    const path = fav.url.slice(SITE_BASE.length) || '/';
    ctx.navigate('voyages', { params: { path } });
  } else {
    void openExternal(fav.url);
  }
}

function createEmptyState(ctx: ScreenContext): HTMLElement {
  const empty = document.createElement('div');
  empty.className = 'empty-state';

  const icon = iconEl('heart', 'empty-state__icon');

  const title = document.createElement('h3');
  title.textContent = 'Aucun favori';

  const text = document.createElement('p');
  text.textContent =
    'Sauvegardez vos croisières et circuits préférés pour les retrouver ici, même hors ligne.';

  const cta = document.createElement('button');
  cta.type = 'button';
  cta.className = 'btn btn--gold';
  cta.textContent = 'Découvrir nos voyages';
  cta.addEventListener('click', () => {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    ctx.navigate('voyages');
  });

  empty.append(icon, title, text, cta);
  return empty;
}