import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type RouterModule = typeof import('../router');

const mocks = vi.hoisted(() => ({
  native: false,
  exitApp: vi.fn(async () => {}),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => mocks.native,
    getPlatform: () => (mocks.native ? 'ios' : 'web'),
  },
}));

vi.mock('@capacitor/app', () => ({
  App: { exitApp: mocks.exitApp },
}));

// TabBar pulls in Haptics at module load; keep it inert under Node.
vi.mock('@capacitor/haptics', () => ({
  Haptics: { impact: vi.fn(async () => {}) },
  ImpactStyle: { Light: 'LIGHT' },
}));

let mod: RouterModule;

beforeEach(async () => {
  vi.resetModules();
  mocks.native = false;
  mocks.exitApp.mockClear();
  vi.stubGlobal('location', { hash: '' });
  // Fresh singleton per test: Router history is module-level state.
  mod = await import('../router');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('router state', () => {
  it('starts on the accueil tab', () => {
    expect(mod.router.getState()).toEqual({ tab: 'accueil' });
  });

  it('navigates and mirrors the tab into location.hash', () => {
    mod.router.navigate('voyages');
    expect(mod.router.getState().tab).toBe('voyages');
    expect(location.hash).toBe('voyages');
  });

  it('passes params through to the route state', () => {
    mod.router.navigate('voyages', { params: { path: '/nos-croisieres' } });
    expect(mod.router.getState()).toEqual({
      tab: 'voyages',
      params: { path: '/nos-croisieres' },
    });
  });
});

describe('router subscribers', () => {
  it('emits state to subscribers on navigate', () => {
    const seen: string[] = [];
    mod.router.subscribe((s) => seen.push(s.tab));
    mod.router.navigate('favoris');
    mod.router.navigate('contact');
    expect(seen).toEqual(['favoris', 'contact']);
  });

  it('stops emitting after the unsubscribe handle is called', () => {
    const seen: string[] = [];
    const unsub = mod.router.subscribe((s) => seen.push(s.tab));
    mod.router.navigate('favoris');
    unsub();
    mod.router.navigate('contact');
    expect(seen).toEqual(['favoris']);
  });
});

describe('router back stack', () => {
  it('walks back through visited tabs', () => {
    mod.router.navigate('voyages');
    mod.router.navigate('favoris');
    mod.router.back();
    expect(mod.router.getState().tab).toBe('voyages');
    mod.router.back();
    expect(mod.router.getState().tab).toBe('accueil');
    expect(location.hash).toBe('accueil');
  });

  it('does not push history for an identical navigation', () => {
    mod.router.navigate('voyages', { params: { path: '/a' } });
    mod.router.navigate('voyages', { params: { path: '/a' } });
    mod.router.back();
    expect(mod.router.getState()).toEqual({ tab: 'accueil' });
  });

  it('pushes a new history entry when params change', () => {
    mod.router.navigate('voyages', { params: { path: '/a' } });
    mod.router.navigate('voyages', { params: { path: '/b' } });
    mod.router.back();
    expect(mod.router.getState()).toEqual({
      tab: 'voyages',
      params: { path: '/a' },
    });
  });

  it('replace navigations do not grow the history', () => {
    mod.router.navigate('voyages');
    mod.router.navigate('contact', { replace: true });
    mod.router.back();
    expect(mod.router.getState().tab).toBe('accueil');
  });

  it('back with an empty history falls home instead of crashing', () => {
    mod.router.navigate('contact', { replace: true });
    mod.router.back();
    expect(mod.router.getState().tab).toBe('accueil');
    expect(location.hash).toBe('accueil');
  });
});

describe('router exit behaviour', () => {
  it('does not exit the app on web when already home', () => {
    mod.router.back();
    expect(mocks.exitApp).not.toHaveBeenCalled();
    expect(mod.router.getState().tab).toBe('accueil');
  });

  it('exits the app on native when back is pressed on home', () => {
    mocks.native = true;
    mod.router.back();
    expect(mocks.exitApp).toHaveBeenCalledTimes(1);
  });
});
