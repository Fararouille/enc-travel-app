import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { createHeader } from './ui/Header';
import { createTabBar } from './ui/TabBar';
import { tabMeta } from './ui/meta';

export type TabId = 'accueil' | 'voyages' | 'favoris' | 'contact';

export interface RouteState {
  tab: TabId;
  /** Optional sub-view params, e.g. { path: '/nos-croisieres' } for Voyages. */
  params?: Record<string, string>;
}

export interface NavigateOpts {
  params?: Record<string, string>;
  /** Replace current history entry instead of pushing. */
  replace?: boolean;
}

export interface ScreenContext {
  state: RouteState;
  params: Record<string, string>;
  navigate: (tab: TabId, opts?: NavigateOpts) => void;
}

type Listener = (state: RouteState) => void;
type ScreenFactory = (ctx: ScreenContext) => HTMLElement;
type ScreenMap = Record<TabId, ScreenFactory>;

const VALID_TABS: readonly TabId[] = ['accueil', 'voyages', 'favoris', 'contact'];

function parseTab(raw: string): TabId {
  return VALID_TABS.includes(raw as TabId) ? (raw as TabId) : 'accueil';
}

/**
 * Render-on-navigate router. Owns the app shell (header / main / tab bar),
 * re-renders the active screen on every navigate, and keeps a back stack
 * for the Android hardware back button.
 */
class Router {
  private state: RouteState = { tab: 'accueil' };
  private listeners = new Set<Listener>();
  private history: RouteState[] = [];
  private screens: ScreenMap | null = null;

  private root: HTMLElement | null = null;
  private header: HTMLElement | null = null;
  private headerTitle: HTMLElement | null = null;
  private headerSubtitle: HTMLElement | null = null;
  private main: HTMLElement | null = null;

  mount(root: HTMLElement, screens: ScreenMap): void {
    this.root = root;
    this.screens = screens;
    root.classList.add('app-shell');
    root.replaceChildren();

    this.header = createHeader('accueil');
    this.headerTitle = this.header.querySelector('.app-header__title');
    this.headerSubtitle = this.header.querySelector('.app-header__subtitle');

    this.main = document.createElement('main');
    this.main.className = 'app-main';

    root.append(this.header, this.main, createTabBar('accueil', (t) => this.navigate(t)));

    window.addEventListener('popstate', () => {
      const tab = parseTab(location.hash.replace('#', ''));
      // Assigning location.hash can fire popstate synchronously in Chromium;
      // ignore it when the tab is unchanged so params survive the navigate.
      if (tab !== this.state.tab) {
        this.navigate(tab, { replace: true });
      }
    });

    const initial = parseTab(location.hash.replace('#', ''));
    this.state = { tab: initial };
    this.render();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getState(): RouteState {
    return this.state;
  }

  navigate(tab: TabId, opts?: NavigateOpts): void {
    const next: RouteState = { tab, params: opts?.params };
    const same =
      this.state.tab === tab &&
      JSON.stringify(this.state.params ?? {}) === JSON.stringify(next.params ?? {});

    if (!same && !opts?.replace) {
      this.history.push({ ...this.state });
    }

    this.state = next;
    if (!opts?.replace) location.hash = tab;
    this.render();
    this.emit();
  }

  /** Android hardware back: pop app history, else home, else exit. */
  back(): void {
    const prev = this.history.pop();
    if (prev) {
      this.state = prev;
      location.hash = prev.tab;
      this.render();
      this.emit();
      return;
    }
    if (this.state.tab !== 'accueil') {
      this.navigate('accueil');
      return;
    }
    if (Capacitor.isNativePlatform()) {
      void CapApp.exitApp();
    }
  }

  private emit(): void {
    for (const fn of this.listeners) fn(this.state);
  }

  private render(): void {
    if (!this.root || !this.screens || !this.main) return;

    const meta = tabMeta(this.state.tab);
    if (this.headerTitle) this.headerTitle.textContent = meta.title;
    if (this.headerSubtitle) this.headerSubtitle.textContent = meta.subtitle;

    this.main.replaceChildren();
    const factory = this.screens[this.state.tab];
    const ctx: ScreenContext = {
      state: this.state,
      params: this.state.params ?? {},
      navigate: (t, o) => this.navigate(t, o),
    };
    this.main.append(factory(ctx));

    const tabBar = this.root.querySelector('.tab-bar');
    if (tabBar) {
      tabBar.replaceWith(createTabBar(this.state.tab, (t) => this.navigate(t)));
    }
  }
}

export const router = new Router();