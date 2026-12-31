/**
 * Store graphics for Google Play, rendered from the Brand Kit and the web preview.
 * Uses only the fictional demo family (src/data/demoFamily.ts).
 *
 *   npx expo start --web --port 8081      (in another terminal)
 *   node scripts/store/google-play.cjs    → store/google-play/
 *
 * Icon 512×512, feature graphic 1024×500 (nl, en) and phone screenshots
 * 1080×1920 (nl, en). The icon and feature graphic do not need the dev server.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { captionedScreens } = require('./captioned.cjs');

const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'store/google-play');
const brand = (f) => fs.readFileSync(path.join(root, 'brand', f), 'utf8');
const tokens = JSON.parse(brand('tokens.json'));
const c = tokens.colors ?? tokens.color;
const font = (p) => 'data:font/ttf;base64,' + fs.readFileSync(path.join(root, 'node_modules/@expo-google-fonts', p)).toString('base64');

const TAGLINE = { nl: 'Kleine gesprekken. Grote herinneringen.', en: 'Small conversations. Big memories.' };

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();

  // Icon: the full-bleed app icon; Google Play applies its own mask.
  const icon = await b.newPage({ viewport: { width: 512, height: 512 } });
  await icon.setContent(`<style>body{margin:0}svg{width:512px;height:512px;display:block}</style>${brand('logo/svg/app-icon-ios.svg')}`);
  await icon.screenshot({ path: path.join(out, 'icon-512.png') });
  await icon.close();

  // Feature graphic: logo and tagline on the background colour.
  for (const locale of ['nl', 'en']) {
    const p = await b.newPage({ viewport: { width: 1024, height: 500 } });
    await p.setContent(`<style>
      @font-face{font-family:Lora;font-style:italic;src:url('${font('lora/400Regular_Italic/Lora_400Regular_Italic.ttf')}')}
      body{margin:0;width:1024px;height:500px;background:${c.background};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:36px}
      .logo svg{width:560px;height:auto;display:block}
      p{margin:0;font-family:Lora;font-style:italic;font-size:40px;color:${c.inkSoft}}
    </style><div class="logo">${brand('logo/svg/sameday-horizontal-on-light.svg')}</div><p>${TAGLINE[locale]}</p>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `feature-graphic-${locale}.png`) });
    await p.close();
  }

  if (process.argv.includes('--no-screens')) return b.close();

  // Phone screenshots, 1080×1920, with the demo family and one line above.
  await captionedScreens(b, {
    size: { width: 360, height: 640 },
    // Taller than the visible part, so the tab bar is not cut in half.
    phone: { width: 402, height: 815 },
    file: (locale, n, name) => path.join(out, `phone-${locale}-${n}-${name}.png`),
    type: 'png',
  });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
