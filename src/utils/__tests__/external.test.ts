import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  native: false,
  browserOpen: vi.fn(async (_opts: { url: string }) => {}),
  windowOpen: vi.fn(),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => mocks.native,
    getPlatform: () => (mocks.native ? 'ios' : 'web'),
  },
}));

vi.mock('@capacitor/browser', () => ({
  Browser: { open: mocks.browserOpen },
}));

import { openExternal, openTel } from '../external';

beforeEach(() => {
  mocks.native = false;
  mocks.browserOpen.mockClear();
  mocks.windowOpen.mockClear();
  vi.stubGlobal('window', {
    open: mocks.windowOpen,
    location: { href: '' },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('openExternal (web preview)', () => {
  it('opens the URL in a new tab with noopener', async () => {
    await openExternal('https://www.enc-travel.fr/nos-croisieres');
    expect(mocks.windowOpen).toHaveBeenCalledWith(
      'https://www.enc-travel.fr/nos-croisieres',
      '_blank',
      'noopener',
    );
    expect(mocks.browserOpen).not.toHaveBeenCalled();
  });

  it('propagates a rejected window.open promise', async () => {
    mocks.windowOpen.mockImplementationOnce(() => {
      throw new Error('popup blocked');
    });
    await expect(openExternal('https://example.com')).rejects.toThrow(
      'popup blocked',
    );
  });
});

describe('openExternal (native shell)', () => {
  it('routes through the Capacitor Browser plugin', async () => {
    mocks.native = true;
    await openExternal('https://resa.egypt-nile-cruises.fr');
    expect(mocks.browserOpen).toHaveBeenCalledWith({
      url: 'https://resa.egypt-nile-cruises.fr',
    });
    expect(mocks.windowOpen).not.toHaveBeenCalled();
  });

  it('propagates plugin errors', async () => {
    mocks.native = true;
    mocks.browserOpen.mockRejectedValueOnce(new Error('browser unavailable'));
    await expect(openExternal('https://example.com')).rejects.toThrow(
      'browser unavailable',
    );
  });
});

describe('openTel', () => {
  it('assigns a tel: URL to window.location', () => {
    openTel('+33145430020');
    expect(window.location.href).toBe('tel:+33145430020');
  });
});
