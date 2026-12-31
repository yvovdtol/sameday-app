/**
 * End-to-end check of Family Flashback in the web build (Dutch UI) with a
 * fictional family: the card, looking first, all rounds, leaving a memory
 * out, the closing, and that it does not come back or change any answer.
 *
 * Run: npx expo start --web, then node tests/e2e/flashback-flow.cjs
 */
const { chromium } = require('playwright');
const dir = process.env.SHOTS_DIR || require('os').tmpdir();
const BASE = process.env.BASE_URL || 'http://localhost:8081';
const [W, H] = (process.env.VIEWPORT || '390x844').split('x').map(Number);
const SCALE = Number(process.env.SCALE || 1);
const KEY = 'sameday:data:v1';
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`);
const day = (ago) => { const d = new Date(); d.setDate(d.getDate() - ago); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const members = [
  { id: 'a', firstName: 'Sanne', ageGroup: 'adult', avatar: 'sunflower', avatarTone: 'ochre', role: 'parent' },
  { id: 'b', firstName: 'Ruben', ageGroup: 'adult', avatar: 'initial', avatarTone: 'sky', role: 'parent' },
  { id: 'c', firstName: 'Noor', ageGroup: 'teen', avatar: 'butterfly', avatarTone: 'plum', role: 'child' },
  { id: 'd', firstName: 'Daan', ageGroup: 'child', birthDate: day(3400), avatar: 'ball', avatarTone: 'terracotta', role: 'child' },
];
const evenings = [
  ['q-animal', 'Een uil: rustig en wijs.', 'Een dolfijn, altijd al.', 'Een kat. Slapen wanneer ik wil.', 'Een T-rex, maar dan een lieve.'],
  ['q-eat-every-day', 'Verse soep met brood.', 'Nasi van mijn moeder.', 'Sushi, zonder twijfel.', 'Pannenkoeken met heel veel stroop.'],
  ['q-superpower', 'De tijd even stilzetten.', 'Teleporteren, nooit meer in de file.', 'Onzichtbaar worden bij wiskunde.', 'Supersnel rennen, sneller dan een cheeta.'],
  ['q-favorite-toy', 'Een houten poppenhuis.', 'Mijn rode skelter.', 'De knuffelolifant.', 'De brandweerauto met de ladder.'],
  ['q-grow-up', 'Leren pottenbakken.', 'Een marathon lopen.', 'Dierenarts, denk ik.', 'Profvoetballer en ook bakker.'],
  ['q-im-ice-cream', 'Honing met tijm.', 'Stroopwafel met zeezout.', 'Popcorn en karamel.', 'Augurk met chocola.'],
  ['q-dream-trip', 'Met de trein door Japan.', 'Fietsen in Noorwegen.', 'New York, alle musea.', 'Naar Legoland, een hele week.'],
  ['q-fv-breakfast', 'Yoghurt met bramen.', 'Een gebakken ei.', 'Koude pizza van gisteren.', 'Wentelteefjes.'],
  ['q-me-den', 'Onder de keukentafel.', 'In de boom achter het huis.', 'Een tent van lakens.', 'Achter de bank met kussens.'],
];
const data = {
  onboarded: true,
  family: { id: 'fam', name: 'Familie Jansen', createdAt: day(280), members },
  settings: { locale: 'nl', country: 'NL', guide: { seen: [], off: true }, lastAgeCheck: day(5), lastBackupAt: `${day(3)}T10:00:00.000Z`, privacyVersion: 1, catalogVersion: 3 },
  entries: evenings.map(([questionId, ...texts], i) => ({
    id: `e${i}`, date: day(200 + i * 6), questionId, locale: 'nl', speakingOrder: ['a', 'b', 'c', 'd'],
    answers: texts.map((answer, j) => ({ memberId: members[j].id, answer, ...(j === 3 ? { ageAtAnswer: 8 } : { groupAtAnswer: j === 2 ? 'teen' : 'adult' }) })),
  })),
  highlights: [], specialDays: [], questionOverrides: {},
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, locale: 'nl-NL' });
  const p = await ctx.newPage();
  const errors = [];
  const external = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  const store = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const btn = (label) => p.getByText(label, { exact: true }).locator('visible=true').last();
  const shot = (name) => p.screenshot({ path: `${dir}/flashback-${name}.png` });
  // The terms are accepted on the welcome screen, as in real use.
  await p.goto(BASE, { waitUntil: 'networkidle', timeout: 240000 });
  await p.waitForTimeout(1000);
  await btn('Ik ga akkoord en ga verder').click();
  await p.waitForTimeout(500);
  await p.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [KEY, data]);
  await p.goto(`${BASE}/today`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1800);
  const before = JSON.stringify((await store()).entries);
  p.on('request', (r) => { if (!r.url().startsWith(BASE) && /^https?:/.test(r.url())) external.push(r.url()); });

  ok('card on Today', await p.getByText('Er ligt een cadeautje voor jullie').count() > 0);
  await btn('Samen openen').scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await shot('1-kaart');
  await btn('Samen openen').click();
  await p.waitForTimeout(2200);
  await shot('2-intro');
  await btn('Eerst zelf even kijken').click();
  await p.waitForTimeout(700);
  await shot('3-vooraf');
  await btn('Weglaten').click();
  await p.waitForTimeout(400);
  const away = (await store()).settings.flashback.used;
  ok('leaving out is remembered straight away', away.length === 1, JSON.stringify(away));
  await btn('Klaar').click();
  await p.waitForTimeout(1200);
  await btn('Samen openen').click();
  await p.waitForTimeout(1200);

  const kinds = new Set();
  let skipped = false;
  for (let i = 0; i < 5; i++) {
    const title = await p.getByRole('heading').locator('visible=true').last().innerText();
    const kind = title === 'Wie zei dit?' ? 'who' : title.startsWith('Wat zei') ? 'what' : 'still';
    const first = !kinds.has(kind);
    kinds.add(kind);
    if (first) await shot(`4-${kind}-a`);
    if (kind === 'still') await btn('Laat zien wat ik toen zei').click();
    else if (kind === 'who') await p.getByLabel('Ruben', { exact: true }).locator('visible=true').last().click();
    else await p.getByRole('button').filter({ hasText: '“' }).locator('visible=true').first().click();
    await p.waitForTimeout(700);
    if (first) await shot(`4-${kind}-b`);
    if (i === 1 && !skipped) {
      skipped = true;
      await btn('Deze liever niet').click();
      await p.waitForTimeout(700);
      i--;
      continue;
    }
    await btn(i === 4 ? 'Afronden' : 'Volgende').click();
    await p.waitForTimeout(700);
  }
  ok('all three kinds of questions', kinds.size === 3, [...kinds].join());
  await p.waitForTimeout(2600);
  ok('closing screen', await p.getByText('Wie is er het meest veranderd, denken jullie?').count() > 0);
  await shot('5-slot');
  await btn('Terug naar vandaag').click();
  await p.waitForTimeout(1500);
  const after = await store();
  const f = after.settings.flashback;
  ok('back on Today, card gone', p.url().endsWith('/today') && await p.getByText('Er ligt een cadeautje voor jullie').count() === 0, p.url());
  ok('five shown and two left out are remembered', f.used.length === 7 && f.count === 1 && !f.ready && !!f.lastOn, JSON.stringify(f));
  ok('no answer changed', JSON.stringify(after.entries) === before);
  ok('nothing sent anywhere', external.length === 0, external.join());
  await p.goto(`${BASE}/flashback`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  ok('opening it again shows a calm message', await p.getByText(/Er ligt nu geen Flashback klaar/).count() > 0);
  ok('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await b.close();
  console.log(results.join('\n'));
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.log(results.join('\n')); console.error(e.message); process.exit(1); });
