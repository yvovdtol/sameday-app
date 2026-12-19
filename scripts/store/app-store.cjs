/**
 * iPhone screenshots for the App Store, rendered from the web preview.
 * Uses only the fictional demo family (src/data/demoFamily.ts).
 *
 *   npx expo start --web --port 8081      (in another terminal)
 *   node scripts/store/app-store.cjs      → store/app-store/
 *
 * 1206×2622 (402×874 at 3×): the size App Store Connect asks for "iPhone with
 * Dynamic Island (medium display)"; smaller iPhones are scaled from it. Five
 * screens in Dutch and English: the demo family only has answers in those two
 * languages, so the other six App Store languages use the English set. Saved as
 * JPEG, because App Store Connect refuses images with an alpha channel.
 */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'store/app-store');
const base = process.env.SAMEDAY_WEB ?? 'http://localhost:8081';

const SCREENS = ['today', 'answer', 'memories', 'family', 'year'];
const LOCALES = { nl: ['NL', 'nl-NL'], en: ['GB', 'en-GB'] };
const only = process.argv.slice(2).filter((a) => a in LOCALES);

function demoData(locale, country) {
  const code = `import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
process.stdout.write(JSON.stringify(createDemoData({ ...DEFAULT_SETTINGS, locale: '${locale}', country: '${country}' })));`;
  const tmp = path.join(root, 'tests', `_store_demo_${locale}.mts`);
  fs.writeFileSync(tmp, code);
  try {
    return execFileSync('node', ['--no-warnings', '--import', './tests/register.mjs', tmp], { cwd: root, encoding: 'utf8' });
  } finally {
    fs.rmSync(tmp);
  }
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const [locale, [country, tag]] of Object.entries(LOCALES)) {
    if (only.length && !only.includes(locale)) continue;
    const data = demoData(locale, country);
    const ctx = await b.newContext({
      viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: tag,
    });
    await ctx.addInitScript((d) => localStorage.setItem('sameday:data:v1', d), data);
    const p = await ctx.newPage();
    for (const [i, name] of SCREENS.entries()) {
      await p.goto(`${base}/${name}`, { waitUntil: 'networkidle', timeout: 240000 });
      await p.waitForTimeout(2500);
      // JPEG: App Store Connect refuses images with an alpha channel, and PNG screenshots have one.
      await p.screenshot({ path: path.join(out, `iphone-${locale}-${i + 1}-${name}.jpg`), type: 'jpeg', quality: 95 });
    }
    await ctx.close();
    console.log('klaar:', locale);
  }
  await b.close();
})();
