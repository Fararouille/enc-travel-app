import { Preferences } from '@capacitor/preferences';

const KEY = 'enc_favorites_v1';

export interface Favorite {
  id: string;
  title: string;
  url: string;
  addedAt: number;
}

async function readAll(): Promise<Favorite[]> {
  const { value } = await Preferences.get({ key: KEY });
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Favorite[]) : [];
  } catch {
    return [];
  }
}

async function writeAll(items: Favorite[]): Promise<void> {
  await Preferences.set({ key: KEY, value: JSON.stringify(items) });
}

export async function listFavorites(): Promise<Favorite[]> {
  return readAll();
}

export async function isFavorite(id: string): Promise<boolean> {
  const items = await readAll();
  return items.some((f) => f.id === id);
}

export async function toggleFavorite(fav: Omit<Favorite, 'addedAt'>): Promise<boolean> {
  const items = await readAll();
  const idx = items.findIndex((f) => f.id === fav.id);
  if (idx >= 0) {
    items.splice(idx, 1);
    await writeAll(items);
    return false;
  }
  items.unshift({ ...fav, addedAt: Date.now() });
  await writeAll(items);
  return true;
}

export async function removeFavorite(id: string): Promise<void> {
  const items = await readAll();
  await writeAll(items.filter((f) => f.id !== id));
}
