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
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'store/google-play');
const base = process.env.SAMEDAY_WEB ?? 'http://localhost:8081';
const brand = (f) => fs.readFileSync(path.join(root, 'brand', f), 'utf8');
const tokens = JSON.parse(brand('tokens.json'));
const c = tokens.colors ?? tokens.color;
const font = (p) => 'data:font/ttf;base64,' + fs.readFileSync(path.join(root, 'node_modules/@expo-google-fonts', p)).toString('base64');

const TAGLINE = { nl: 'Kleine gesprekken. Grote herinneringen.', en: 'Small conversations. Big memories.' };
const SCREENS = ['today', 'answer', 'memories', 'family', 'year'];

function demoData(locale) {
  const code = `import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
process.stdout.write(JSON.stringify(createDemoData({ ...DEFAULT_SETTINGS, locale: '${locale}', country: '${locale === 'nl' ? 'NL' : 'GB'}' })));`;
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

  // Icon: the full-bleed app icon; Google Play applies its own mask.
  const icon = await b.newPage({ viewport: { width: 512, height: 512 } });
  await icon.setContent(`<style>body{margin:0}svg{width:512px;height:512px;display:block}</style>${brand('logo/svg/app-icon-ios.svg')}`);
  await icon.screenshot({ path: path.join(out, 'icon-512.png') });
  await icon.close();

  // Feature graphic: logo and tagline on the background colour.
  for (const locale of ['nl', 'en']) {
    const p = await b.newPage({ viewport: { width: 1024, height: 500 } });
    await p.setContent(`<style>
      @font-face{font-family:Fraunces;font-style:italic;src:url('${font('fraunces/400Regular_Italic/Fraunces_400Regular_Italic.ttf')}')}
      body{margin:0;width:1024px;height:500px;background:${c.background};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:36px}
      .logo svg{width:560px;height:auto;display:block}
      p{margin:0;font-family:Fraunces;font-style:italic;font-size:40px;color:${c.inkSoft}}
    </style><div class="logo">${brand('logo/svg/sameday-horizontal-on-light.svg')}</div><p>${TAGLINE[locale]}</p>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `feature-graphic-${locale}.png`) });
    await p.close();
  }

  if (process.argv.includes('--no-screens')) return b.close();

  // Phone screenshots, 1080×1920, with the demo family.
  for (const locale of ['nl', 'en']) {
    const data = demoData(locale);
    const ctx = await b.newContext({
      viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      locale: locale === 'nl' ? 'nl-NL' : 'en-GB',
    });
    await ctx.addInitScript((d) => localStorage.setItem('sameday:data:v1', d), data);
    const p = await ctx.newPage();
    for (const [i, name] of SCREENS.entries()) {
      await p.goto(`${base}/${name}`, { waitUntil: 'networkidle', timeout: 240000 });
      await p.waitForTimeout(2500);
      await p.screenshot({ path: path.join(out, `phone-${locale}-${i + 1}-${name}.png`) });
    }
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
