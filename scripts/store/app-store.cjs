/**
 * iPhone screenshots for the App Store, rendered from the web preview.
 *
 *   npx expo start --web --port 8081      (in another terminal)
 *   node scripts/store/app-store.cjs [nl|en]   → store/app-store/
 *
 * 1320×2868 (440×956 at 3×): the 6.9-inch size; smaller iPhones are scaled
 * from it. Dutch and English: the demo family only has answers in those two
 * languages, so the other six App Store languages use the English set.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { captionedScreens } = require('./captioned.cjs');

const out = path.resolve(__dirname, '../../store/app-store');

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  await captionedScreens(b, {
    size: { width: 440, height: 956 },
    // Taller than the visible part, so the tab bar is not cut in half.
    phone: { width: 402, height: 940 },
    file: (locale, n, name) => path.join(out, `iphone-${locale}-${n}-${name}.jpg`),
    type: 'jpeg',
    only: process.argv.slice(2).filter((a) => a === 'nl' || a === 'en'),
  });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
