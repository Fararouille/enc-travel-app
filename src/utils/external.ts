import { Browser } from '@capacitor/browser';
import { isNative } from './platform';

/**
 * Open a URL outside the app shell.
 * - Native: @capacitor/browser (system browser / in-app browser tab).
 * - Web preview: new tab.
 * Used for every external link (socials, booking engine, mailto:, youtu.be,
 * non-enc-travel.fr domains) — never rendered inside the iframe.
 */
export async function openExternal(url: string): Promise<void> {
  if (isNative()) {
    await Browser.open({ url });
  } else {
    window.open(url, '_blank', 'noopener');
  }
}

/**
 * Dial a phone number. tel: must go through window.location on native —
 * Browser.open cannot hand a tel: URL to the dialer reliably.
 */
export function openTel(phone: string): void {
  window.location.href = `tel:${phone}`;
}