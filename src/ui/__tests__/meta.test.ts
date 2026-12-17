import { describe, it, expect } from 'vitest';
import { TAB_META, tabMeta } from '../meta';
import type { TabId } from '../../router';

describe('TAB_META', () => {
  it('defines the four app tabs in order', () => {
    expect(TAB_META.map((m) => m.id)).toEqual([
      'accueil',
      'voyages',
      'favoris',
      'contact',
    ]);
  });

  it('every entry has non-empty chrome copy and an icon', () => {
    for (const meta of TAB_META) {
      expect(meta.label.trim()).not.toBe('');
      expect(meta.title.trim()).not.toBe('');
      expect(meta.subtitle.trim()).not.toBe('');
      expect(meta.icon.trim()).not.toBe('');
    }
  });

  it('tab ids are unique', () => {
    const ids = TAB_META.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('tabMeta', () => {
  it('returns the matching entry for a known tab', () => {
    const voyages = tabMeta('voyages');
    expect(voyages.id).toBe('voyages');
    expect(voyages.title).toBe('Voyages');
    expect(voyages.icon).toBe('compass');
  });

  it('falls back to the first entry for an unknown tab', () => {
    const fallback = tabMeta('nope' as unknown as TabId);
    expect(fallback).toBe(TAB_META[0]);
    expect(fallback.id).toBe('accueil');
  });

  it('resolves every declared tab id', () => {
    for (const meta of TAB_META) {
      expect(tabMeta(meta.id)).toBe(meta);
    }
  });
});
