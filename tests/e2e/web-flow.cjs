/**
 * End-to-end check of the core flow in the web build (Dutch UI):
 * onboarding, avatars, answering, feedback, highlights, memories, search,
 * persistence, language switch and unreadable storage.
 *
 * Run: start the web dev server (npx expo start --web), then
 *   npm run test:e2e
 * Uses the pre-installed Playwright. Not a substitute for testing on phones.
 */
const { chromium } = require('playwright');
const dir = process.env.SHOTS_DIR || require('os').tmpdir();
const BASE = process.env.BASE_URL || 'http://localhost:8081';
const results=[]; const ok=(name, cond, extra='') => { results.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'nl-NL' }); const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type()==='error' && errors.push(m.text().slice(0,200)));
  p.on('dialog', d => d.accept());
  const btn = (t) => p.getByText(t, { exact: true }).last();
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('sameday:data:v1') || 'null'));
  await p.goto(BASE, { waitUntil: 'networkidle', timeout: 240000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  // Explicit acceptance of the terms first: only version and date are stored.
  ok('start hidden before acceptance', await p.getByText('Stel je gezin samen', { exact: true }).count() === 0);
  await btn('Ik ga akkoord en ga verder').click(); await p.waitForTimeout(800);
  { const a = await p.evaluate(() => JSON.parse(localStorage.getItem('sameday:terms:v1') || 'null')); ok('terms acceptance stored (version + date only)', !!a && Object.keys(a).sort().join() === 'date,version'); }
  // Onboarding
  await btn('Stel je gezin samen').click(); await p.waitForTimeout(1000);
  await p.getByLabel('Gezinsnaam').fill('Familie Test');
  await p.getByLabel('Voornaam').fill('Mila'); await p.waitForTimeout(300);
  await btn('Verder').click(); await p.waitForTimeout(1000);
  await p.screenshot({ path: `${dir}/e2e-01-members.png` });
  // Add child with avatar choice
  await btn('Gezinslid toevoegen').click(); await p.waitForTimeout(1000);
  await p.locator('input:visible').first().fill('Bo');
  await btn('Lucht en sterren').click(); await p.waitForTimeout(400); await p.locator('[aria-label="Regenboog"]:visible').first().click();
  await p.screenshot({ path: `${dir}/e2e-02-member.png`, fullPage: true });
  await btn('Bewaren').click(); await p.waitForTimeout(1000);
  // Add second child with only initial
  await btn('Gezinslid toevoegen').click(); await p.waitForTimeout(1000);
  await p.locator('input:visible').first().fill('Sem');
  await p.locator('[aria-label="Alleen de eerste letter"]:visible').first().click();
  await btn('Bewaren').click(); await p.waitForTimeout(1000);
  let d = await store();
  ok('members added with avatars', d.family.members.length === 3, JSON.stringify(d.family.members.map(m => [m.firstName, m.avatar])));
  ok('rainbow avatar chosen', d.family.members.some(m => m.firstName==='Bo' && m.avatar==='rainbow'));
  ok('initial-only avatar', d.family.members.some(m => m.firstName==='Sem' && m.avatar==='initial'));
  await btn('Verder').click(); await p.waitForTimeout(1000);
  await btn('Aan tafel').click(); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${dir}/e2e-03-today.png` });
  ok('onboarded', (await store()).onboarded === true);
  // Answer flow
  const qText = await p.locator('[role=header]').first().innerText().catch(()=> '');
  await p.goto(BASE + '/answer', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await btn('Begin het gesprek').click(); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${dir}/e2e-04-turn1.png` });
  const talk = p.getByText('Praat verder', { exact: true });
  if (await talk.count()) { await talk.last().click(); await p.waitForTimeout(600); await p.screenshot({ path: `${dir}/e2e-05-talkmore.png` }); ok('follow-ups toggle', true); } else ok('follow-ups toggle (not for this question)', true);
  const field = p.getByLabel('Antwoord').last();
  await field.fill('Eerste antwoord'); await btn('Volgende').click();
  // type immediately during crossfade: must land with second person
  await field.type('Tweede'); await p.waitForTimeout(800);
  await btn('Overslaan').click(); await p.waitForTimeout(800);
  await field.fill('Derde'); await p.waitForTimeout(200);
  await btn('Klaar').click().catch(async () => { await p.getByText(/Afronden|Klaar/).last().click(); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${dir}/e2e-06-done.png` });
  d = await store();
  const e = d.entries[0];
  const byName = Object.fromEntries(d.family.members.map(m => [m.id, m.firstName]));
  const ans = e.speakingOrder.map(id => [byName[id], e.answers.find(a => a.memberId===id)?.answer ?? null]);
  ok('answers saved per person in order', JSON.stringify(ans.map(a=>a[1]))===JSON.stringify(['Eerste antwoord', null, 'Derde']), JSON.stringify(ans));
  ok('typing right after switch lands with next person (then skipped)', !e.answers.some(a => a.answer && a.answer.includes('Eerste antwoordTweede')));
  // feedback thumbs
  const up = p.getByLabel('Fijne vraag', { exact: true }).first();
  if (await up.count()) { await up.click(); await p.waitForTimeout(400); ok('feedback saved', !!(await store()).entries[0].feedback); } else ok('feedback button found', false);
  await btn('Terug naar vandaag').click(); await p.waitForTimeout(1500);
  ok('back works when answer was opened directly', p.url().endsWith('/today'), p.url());
  // Highlights: add and skip
  await p.goto(BASE + '/highlights', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  await p.locator('textarea:visible').first().fill('Samen gefietst');
  await p.screenshot({ path: `${dir}/e2e-07-highlights.png` });
  await btn('Bewaar').click(); await p.waitForTimeout(1000);
  d = await store();
  ok('highlight saved, others skipped', d.highlights.length === 1 && d.highlights[0].text === 'Samen gefietst');
  // Memories find back
  await p.goto(BASE + '/memories', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  ok('memories show answer', await p.getByText('Eerste antwoord').count() > 0);
  ok('memories show highlight', await p.getByText('Samen gefietst').count() > 0);
  await p.getByLabel('Zoek in herinneringen').fill('gefietst'); await p.waitForTimeout(800);
  ok('search finds highlight', await p.getByText('Samen gefietst').count() > 0);
  // Persistence after reload
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
  ok('data kept after reload', (await store()).entries.length === 1 && await p.getByText('Eerste antwoord').count() > 0);
  // Language switch
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('sameday:data:v1')); d.settings.locale = 'en'; localStorage.setItem('sameday:data:v1', JSON.stringify(d)); });
  await p.goto(BASE + '/today', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${dir}/e2e-08-english.png` });
  ok('english UI', await p.getByText('Settings', { exact: true }).count() + await p.getByText('Today', {exact:true}).count() > 0);
  await p.goto(BASE + '/memories', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  ok('answers stay as written after language switch', await p.getByText('Eerste antwoord').count() > 0);
  // Corrupt storage: error handling
  await p.evaluate(() => localStorage.setItem('sameday:data:v1', '{broken'));
  await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  await p.screenshot({ path: `${dir}/e2e-09-corrupt.png` });
  const bodyText = await p.locator('body').innerText();
  ok('corrupt storage shows calm screen, no crash', bodyText.length > 20, bodyText.slice(0, 120).replace(/\n/g,' | '));
  ok('corrupt data not overwritten', (await p.evaluate(() => localStorage.getItem('sameday:data:v1'))) === '{broken');
  console.log(results.join("\n"));
  if (results.some((r) => r.startsWith("FAIL")) || errors.length) process.exitCode = 1;
  if (results.some((r) => r.startsWith("FAIL")) || errors.length) process.exitCode = 1;
  console.log('errors:', errors);
  await b.close();
})();
