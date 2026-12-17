// Renders the 1024x500 feature graphic for Google Play from feature.html.
import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
await page.goto('file:///C:/Users/hp/Desktop/Application%20ENC/scripts/store-assets/feature.html');
await page.waitForTimeout(500);
await page.screenshot({ path: 'store-assets/feature-graphic.png' });
await browser.close();
console.log('feature-graphic.png done');