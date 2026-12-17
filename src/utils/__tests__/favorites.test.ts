import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * In-memory stand-in for @capacitor/preferences.
 * The storage key is private to src/utils/favorites.ts — reusing the
 * literal here lets tests inject corrupt payloads directly.
 */
const store = vi.hoisted(() => new Map<string, string>());

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(async ({ key }: { key: string }) => ({
      value: store.has(key) ? store.get(key) : null,
    })),
    set: vi.fn(async ({ key, value }: { key: string; value: string }) => {
      store.set(key, value);
    }),
    remove: vi.fn(async ({ key }: { key: string }) => {
      store.delete(key);
    }),
  },
}));

import {
  listFavorites,
  isFavorite,
  toggleFavorite,
  removeFavorite,
} from '../favorites';

const KEY = 'enc_favorites_v1';

const CRUISE = {
  id: 'croisiere-nile-1',
  title: 'Croisière Nil 4 jours',
  url: 'https://www.enc-travel.fr/nos-croisieres/nile-1',
};

const CIRCUIT = {
  id: 'circuite-egypte-2',
  title: 'Circuit Égypte 8 jours',
  url: 'https://www.enc-travel.fr/nos-circuits/egypte-2',
};

beforeEach(() => {
  store.clear();
});

describe('favorites storage', () => {
  it('returns an empty list when nothing is stored', async () => {
    await expect(listFavorites()).resolves.toEqual([]);
  });

  it('adds a favorite, stamps addedAt, and reports it as a favorite', async () => {
    const before = Date.now();
    await expect(toggleFavorite(CRUISE)).resolves.toBe(true);

    const items = await listFavorites();
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({ ...CRUISE, addedAt: items[0].addedAt });
    expect(items[0].addedAt).toBeGreaterThanOrEqual(before);
    expect(items[0].addedAt).toBeLessThanOrEqual(Date.now());
    await expect(isFavorite(CRUISE.id)).resolves.toBe(true);
    await expect(isFavorite('does-not-exist')).resolves.toBe(false);
  });

  it('removes the favorite on a second toggle', async () => {
    await toggleFavorite(CRUISE);
    await expect(toggleFavorite(CRUISE)).resolves.toBe(false);
    await expect(listFavorites()).resolves.toEqual([]);
    await expect(isFavorite(CRUISE.id)).resolves.toBe(false);
  });

  it('keeps the most recently added favorite first', async () => {
    await toggleFavorite(CRUISE);
    await toggleFavorite(CIRCUIT);

    const items = await listFavorites();
    expect(items.map((f) => f.id)).toEqual([CIRCUIT.id, CRUISE.id]);
  });

  it('removes only the requested favorite', async () => {
    await toggleFavorite(CRUISE);
    await toggleFavorite(CIRCUIT);

    await removeFavorite(CRUISE.id);

    const items = await listFavorites();
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe(CIRCUIT.id);
  });

  it('removeFavorite on an unknown id is a no-op', async () => {
    await toggleFavorite(CRUISE);
    await removeFavorite('unknown-id');
    await expect(listFavorites()).resolves.toHaveLength(1);
  });

  it('persists across separate reads (same key)', async () => {
    await toggleFavorite(CRUISE);
    // A second read goes through the same stored payload.
    const again = await listFavorites();
    expect(again[0].title).toBe(CRUISE.title);
  });
});

describe('favorites corrupt storage', () => {
  it('treats a non-JSON payload as empty', async () => {
    store.set(KEY, '{oops not json');
    await expect(listFavorites()).resolves.toEqual([]);
  });

  it('treats a JSON non-array payload as empty', async () => {
    store.set(KEY, '{"id":"sneaky"}');
    await expect(listFavorites()).resolves.toEqual([]);
    await expect(isFavorite('sneaky')).resolves.toBe(false);
  });

  it('recovers from corrupt storage after a fresh toggle', async () => {
    store.set(KEY, 'garbage');
    await expect(toggleFavorite(CRUISE)).resolves.toBe(true);
    const items = await listFavorites();
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe(CRUISE.id);
  });
});
