/**
 * Renders the logo PNGs (Brand Kit + app icons in assets/) from the SVGs that
 * `npm run brand:build` wrote, using Chromium via Playwright.
 *
 *   npm run brand:build && npm run brand:png
 *
 * brand/logo/png/rendered-from.json records which SVG each PNG came from, so
 * `npm run brand:check` notices when the PNGs are out of date.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright ontbreekt. Installeer het met: npm i -g playwright && npx playwright install chromium');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(path.join(ROOT, 'brand/logo/manifest.json'), 'utf8'));
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
const rendered = {};
for (const v of manifest.variants) {
  const markup = readFileSync(path.join(ROOT, v.svg), 'utf8');
  for (const png of v.png) {
    await page.setViewportSize({ width: png.width, height: png.height });
    const sized = markup.replace(/width="[\d.]+" height="[\d.]+"/, `width="${png.width}" height="${png.height}"`);
    await page.setContent(`<html><body style="margin:0;background:transparent">${sized}</body></html>`);
    const out = path.join(ROOT, png.file);
    mkdirSync(path.dirname(out), { recursive: true });
    await page.locator('svg').first().screenshot({ path: out, omitBackground: true });
  }
  rendered[v.name] = v.svgHash;
}
await browser.close();
writeFileSync(path.join(ROOT, 'brand/logo/png/rendered-from.json'), JSON.stringify(rendered, null, 2) + '\n');
console.log(`Logo-PNG's gerenderd: ${Object.keys(rendered).length} varianten.`);
