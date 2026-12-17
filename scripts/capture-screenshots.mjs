/**
 * Store screenshot capture for ENC Travel app shell.
 * Sizes: iOS 6.9" (1290x2796), iOS 6.5" (1242x2688), Google Play phone (1080x1920).
 * Views: Accueil, Voyages (live site iframe), Favoris (seeded), Contact.
 *
 * Usage: node scripts/capture-screenshots.mjs
 * Serves the built app via `vite preview` on port 4711.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'http://localhost:4711';
const TARGETS = [
  { name: 'ios-6_9', width: 430, height: 932, scale: 3, out: '1290x2796' },
  { name: 'ios-6_5', width: 414, height: 896, scale: 3, out: '1242x2688' },
  { name: 'play-phone', width: 360, height: 640, scale: 3, out: '1080x1920' },
];

const SEED_FAVORITES = [
  {
    id: '/nos-croisieres',
    title: 'Croisières sur le Nil',
    url: 'https://www.enc-travel.fr/nos-croisieres',
    addedAt: Date.now() - 86400000,
  },
  {
    id: '/nos-sejours',
    title: 'Séjours sur la Mer Rouge',
    url: 'https://www.enc-travel.fr/nos-sejours',
    addedAt: Date.now() - 3600000,
  },
];

const preview = spawn('npx', ['vite', 'preview', '--port', '4711', '--strictPort'], {
  stdio: 'ignore',
  shell: process.platform === 'win32',
});

async function waitForServer(url, tries = 30) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server not reachable at ${url}`);
}

async function capture(browser) {
  for (const t of TARGETS) {
    await mkdirSync(`screenshots/${t.name}`, { recursive: true });
    const ctx = await browser.newContext({
      viewport: { width: t.width, height: t.height },
      deviceScaleFactor: t.scale,
      hasTouch: true,
      isMobile: true,
      locale: 'fr-FR',
    });
    const page = await ctx.newPage();

    // --- Accueil (landing) ---
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('nav.tab-bar', { timeout: 10000 });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `screenshots/${t.name}/01-accueil.png` });

    // --- Favoris (seeded) ---
    await page.evaluate((favs) => {
      const raw = JSON.stringify(favs);
      localStorage.setItem('enc_favorites_v1', raw);
      localStorage.setItem('preferences_enc_favorites_v1', raw);
    }, SEED_FAVORITES);
    await page.goto(`${BASE}#favoris`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('nav.tab-bar', { timeout: 10000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `screenshots/${t.name}/02-favoris.png` });

    // --- Voyages (live iframe) ---
    await page.goto(`${BASE}#voyages`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('iframe.voyages-frame__iframe', { timeout: 10000 });
    await page.waitForTimeout(12000);
    await page.screenshot({ path: `screenshots/${t.name}/03-voyages.png` });

    // --- Contact ---
    await page.goto(`${BASE}#contact`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('nav.tab-bar', { timeout: 10000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `screenshots/${t.name}/04-contact.png` });

    await ctx.close();
    console.log(`captured ${t.name} (${t.out})`);
  }
}

try {
  await waitForServer(BASE);
  const browser = await chromium.launch();
  await capture(browser);
  await browser.close();
  console.log('DONE');
} finally {
  preview.kill();
}