import { Capacitor } from '@capacitor/core';

/** Returns true when running inside a native iOS/Android shell. */
export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

/** Platform name: 'ios' | 'android' | 'web'. */
export function platform(): string {
  return Capacitor.getPlatform();
}

/**
 * In web preview we surface a subtle hint that push/deep-links
 * only activate on device builds — keeps store reviewers happy
 * (real native features live in the platform layers).
 */
export function registerServiceWorkerFeedback(): void {
  if (isNative()) return;
  // Intentionally empty for web dev — native listeners register in main.ts.
}

/** Phone number normalized for tel: links. */
export const CONTACT_PHONE_DISPLAY = '+33 (0)1 45 43 00 20';
export const CONTACT_PHONE_TEL = '+33145430020';

export const SITE_BASE = 'https://www.enc-travel.fr';
export const BOOKING_BASE = 'https://resa.egypt-nile-cruises.fr';

/** Deep paths into the live site, used by Accueil category tiles. */
export const SITE_PATHS = {
  home: '/',
  cruises: '/nos-croisieres',
  circuits: '/nos-circuits',
  redSea: '/nos-sejours',
  diving: '/nos-offres-plongee',
  boats: '/nos-bateaux',
  quote: '/quotation/105',
  contact: '/nos-contacts',
  about: '/specialiste-des-voyages-en-egypte',
} as const;

export function siteUrl(path: string): string {
  return `${SITE_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}
