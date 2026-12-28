/**
 * Store screenshots with one short line above the app (owner's choice, 28-12-2026).
 * Shared by app-store.cjs and google-play.cjs. Uses only the fictional demo
 * family (src/data/demoFamily.ts) and the Brand Kit's colours and typeface.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const base = process.env.SAMEDAY_WEB ?? 'http://localhost:8081';
const colors = (({ colors, color }) => colors ?? color)(JSON.parse(fs.readFileSync(path.join(root, 'brand/tokens.json'), 'utf8')));
const lora = fs.readFileSync(path.join(root, 'node_modules/@expo-google-fonts/lora/500Medium/Lora_500Medium.ttf')).toString('base64');

/** A quiet evening without holidays nearby, so the pictures do not date. */
const EVENING = '2026-09-15T18:30:00';

/** The first three are what people see in the search results. */
const SCREENS = [
  { name: 'then-now', nl: 'Dezelfde vraag. Een beetje ouder.', en: 'Same question. A little older.' },
  { name: 'today', nl: 'Eén vraag voor het hele gezin', en: 'One question for the whole family' },
  { name: 'answer', nl: 'Iedereen komt aan de beurt', en: 'Everyone gets a turn' },
  { name: 'memories', nl: 'Bewaar wat ze zeggen', en: 'Keep what they say' },
  { name: 'year', nl: 'Jullie jaar in woorden', en: 'Your year in words' },
];
const LOCALES = { nl: ['NL', 'nl-NL'], en: ['GB', 'en-GB'] };

function demoData(locale, country) {
  const code = `const Real = Date;
globalThis.Date = class extends Real { constructor(...a: any[]) { super(...((a.length ? a : ['${EVENING}']) as [any])); } static now() { return new Real('${EVENING}').getTime(); } } as DateConstructor;
const { createDemoData, DEFAULT_SETTINGS } = await import('@/data/demoFamily');
process.stdout.write(JSON.stringify(createDemoData({ ...DEFAULT_SETTINGS, locale: '${locale}', country: '${country}' })));`;
  const tmp = path.join(root, 'tests', `_store_demo_${locale}.mts`);
  fs.writeFileSync(tmp, code);
  try {
    return JSON.parse(execFileSync('node', ['--no-warnings', '--import', './tests/register.mjs', tmp], { cwd: root, encoding: 'utf8' }));
  } finally {
    fs.rmSync(tmp);
  }
}

/** Children first, a warm question for tonight and a few hearts: only in the pictures. */
function staged(data) {
  data.family.members.reverse();
  data.questionOverrides = { [EVENING.slice(0, 10)]: 'q-favorite-together' };
  for (const e of data.entries.slice(-3)) e.answers[0].favorite = true;
  // No word broken over two lines in the first picture, and no club name in the store.
  return JSON.parse(JSON.stringify(data).replace('Prinses. En brandweervrouw.', 'Prinses. En brandweer.').replace('Profvoetballer bij Ajax.', 'Voetballer bij de profs.'));
}

/** The question the demo family answered twice, about a year apart. */
function askedTwice(data) {
  const id = data.entries.map((e) => e.questionId).find((q, i, all) => all.indexOf(q) !== i);
  if (!id) throw new Error('The demo family has no question that was asked twice');
  return id;
}

/**
 * @param browser Playwright browser
 * @param size    canvas in CSS pixels, saved at 3×; `phone` is the app's own viewport
 * @param file    (locale, number, name) → absolute path
 */
async function captionedScreens(browser, { size, phone, file, type, only = [] }) {
  for (const [locale, [country, tag]] of Object.entries(LOCALES)) {
    if (only.length && !only.includes(locale)) continue;
    const data = staged(demoData(locale, country));
    const ctx = await browser.newContext({ viewport: phone, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: tag });
    await ctx.addInitScript((d) => localStorage.setItem('sameday:data:v1', d), JSON.stringify(data));
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(EVENING));
    const canvas = await browser.newPage({ viewport: size, deviceScaleFactor: 3 });
    for (const [i, screen] of SCREENS.entries()) {
      const route = screen.name === 'then-now' ? `compare?questionId=${askedTwice(data)}` : screen.name;
      await p.goto(`${base}/${route}`, { waitUntil: 'networkidle', timeout: 240000 });
      await p.waitForTimeout(2500);
      // Only there because staged() picked the question; a normal evening does not show it.
      await p.getByText(/^(Terug naar de eerste vraag|Back to the first question)$/).evaluateAll((els) => els.forEach((el) => (el.parentElement.style.display = 'none')));
      const shot = (await p.screenshot()).toString('base64');
      await canvas.setContent(`<style>
        @font-face{font-family:Lora;font-weight:500;src:url('data:font/ttf;base64,${lora}')}
        body{margin:0;width:${size.width}px;height:${size.height}px;overflow:hidden;background:${colors.terracottaSoft}}
        h1{box-sizing:border-box;margin:0;height:${Math.round(size.height * 0.19)}px;padding:0 28px;display:flex;align-items:center;justify-content:center;
          text-align:center;text-wrap:balance;font:500 ${Math.round(size.width * 0.084)}px/1.2 Lora;color:${colors.ink}}
        img{display:block;margin:0 auto;width:${Math.round(size.width * 0.86)}px;border-radius:32px 32px 0 0;border:1px solid ${colors.lineStrong};border-bottom:0}
      </style><h1>${screen[locale]}</h1><img src="data:image/png;base64,${shot}">`);
      await canvas.evaluate(() => Promise.all([document.fonts.ready, document.images[0].decode()]));
      // JPEG: App Store Connect refuses images with an alpha channel.
      await canvas.screenshot({ path: file(locale, i + 1, screen.name), type, ...(type === 'jpeg' ? { quality: 95 } : null) });
    }
    await canvas.close();
    await ctx.close();
    console.log('klaar:', locale);
  }
}

module.exports = { captionedScreens };
