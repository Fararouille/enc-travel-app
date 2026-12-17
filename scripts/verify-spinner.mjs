// Verifies: spinner shows during iframe load, fallback never flashes, content arrives.
import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

const results = [];
const t0 = Date.now();

await page.goto(`${BASE}#voyages`, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.voyages-loading__spinner', { timeout: 10000 });
const spinnerAt = Date.now() - t0;
results.push(`spinner visible at ${spinnerAt}ms`);

for (let i = 0; i < 40; i++) {
  const failVisible = await page
    .locator('.voyages-fallback')
    .evaluate((el) => el && !el.hidden)
    .catch(() => false);
  if (failVisible) {
    results.push(`FALLBACK SHOWN at ${i * 500}ms — BAD`);
    break;
  }
  const iframeVisible = await page
    .locator('iframe.voyages-frame__iframe')
    .evaluate((el) => el && !el.classList.contains('is-hidden'))
    .catch(() => false);
  if (iframeVisible) {
    const note = await page.locator('.voyages-loading__note').textContent().catch(() => '');
    results.push(`iframe visible at ${i * 500}ms (spinner note was: "${note}")`);
    results.push('no fallback flash detected during wait');
    break;
  }
  await page.waitForTimeout(500);
}

const spinnerStill = await page
  .locator('.voyages-loading')
  .evaluate((el) => el && !el.hidden)
  .catch(() => null);
results.push(`spinner removed after load: ${spinnerStill === false}`);

console.log(results.join('\n'));
await browser.close();