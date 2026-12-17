import { describe, it, expect, vi, beforeEach } from 'vitest';

/** Mutable fake so tests can flip between web and native at runtime. */
const fake = vi.hoisted(() => ({
  native: false,
  platform: 'web' as string,
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => fake.native,
    getPlatform: () => fake.platform,
  },
}));

import {
  isNative,
  platform,
  registerServiceWorkerFeedback,
  siteUrl,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  SITE_BASE,
  BOOKING_BASE,
  SITE_PATHS,
} from '../platform';

beforeEach(() => {
  fake.native = false;
  fake.platform = 'web';
});

describe('siteUrl', () => {
  it('prefixes paths that already start with a slash', () => {
    expect(siteUrl('/nos-croisieres')).toBe(`${SITE_BASE}/nos-croisieres`);
  });

  it('adds a leading slash to bare paths', () => {
    expect(siteUrl('nos-circuits')).toBe(`${SITE_BASE}/nos-circuits`);
  });

  it('handles the home path', () => {
    expect(siteUrl('/')).toBe(`${SITE_BASE}/`);
  });

  it('every predefined site path is absolute-safe', () => {
    for (const path of Object.values(SITE_PATHS)) {
      expect(path.startsWith('/')).toBe(true);
      expect(siteUrl(path).startsWith(`${SITE_BASE}/`)).toBe(true);
    }
  });
});

describe('constants', () => {
  it('tel number is dialer-safe (no spaces or parens)', () => {
    expect(CONTACT_PHONE_TEL).toBe('+33145430020');
    expect(CONTACT_PHONE_TEL).not.toMatch(/[\s()]/);
    expect(CONTACT_PHONE_DISPLAY).toContain('+33');
  });

  it('bases are https URLs', () => {
    expect(SITE_BASE.startsWith('https://')).toBe(true);
    expect(BOOKING_BASE.startsWith('https://')).toBe(true);
  });
});

describe('platform detection', () => {
  it('reports web when not in a native shell', () => {
    expect(isNative()).toBe(false);
    expect(platform()).toBe('web');
  });

  it('reports native when Capacitor says so', () => {
    fake.native = true;
    fake.platform = 'android';
    expect(isNative()).toBe(true);
    expect(platform()).toBe('android');
  });

  it('registerServiceWorkerFeedback is a safe no-op', () => {
    expect(registerServiceWorkerFeedback()).toBeUndefined();
    fake.native = true;
    expect(registerServiceWorkerFeedback()).toBeUndefined();
  });
});
