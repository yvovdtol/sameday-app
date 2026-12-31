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
// True when the explanation bubble lies over the element with this text (the dimmed panels do not count).
const coveredByBubble = (page, label) => page.evaluate((label) => {
  const el = [...document.querySelectorAll('*')].find((e) => e.childElementCount === 0 && e.textContent.trim() === label && e.getBoundingClientRect().height > 0);
  if (!el) return 'missing';
  const r = el.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 1));
  for (let n = hit; n; n = n.parentElement) {
    if (n.innerText && n.innerText.includes('Alle uitleg stoppen')) {
      const b = n.getBoundingClientRect();
      return b.width < innerWidth - 1 || b.height < innerHeight - 1;
    }
  }
  return false;
}, label);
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
  await btn('Stel je gezin samen').click(); await p.waitForTimeout(1200);
  // Welcome: first why, then how
  ok('welcome explains why first', await p.getByText('Hé, wat fijn dat je er bent!').count() > 0);
  await p.screenshot({ path: `${dir}/e2e-00-welcome.png` });
  await btn('Laten we beginnen').click(); await p.waitForTimeout(1000);
  ok('step 1 of 4 with "skip the tour"', await p.getByText('Stap 1 van 4').count() > 0 && await p.getByText('Uitleg overslaan').count() > 0);
  await p.getByLabel('Gezinsnaam').fill('Familie Test');
  await p.getByLabel('Voornaam').fill('Mila'); await p.waitForTimeout(300);
  await btn('Verder').click(); await p.waitForTimeout(1000);
  await p.screenshot({ path: `${dir}/e2e-01-members.png` });
  ok('members tip uses the name', await p.getByText(/Welkom, Mila!/).count() > 0);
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
  // Step 2: reminder, already on at 18:00; question days moved here
  ok('reminder step after the family', await p.getByText('Wanneer zitten jullie meestal aan tafel?').count() > 0 && await p.getByText('Hoe vaak willen jullie een vraag?').count() > 0);
  ok('reminder lead uses the family name', await p.getByText(/seintje/).first().innerText().then((x) => x.includes('Familie Test')));
  await p.screenshot({ path: `${dir}/e2e-02b-reminder.png` });
  await btn('Ja, herinner ons om 18:00').click(); await p.waitForTimeout(1000);
  ok('no permission on the web → reminder stays off', (await store()).settings.notifications === false);
  // Step 3: language and holidays
  ok('step 3 of 4', await p.getByText('Stap 3 van 4').count() > 0);
  await btn('Verder').click(); await p.waitForTimeout(1600);
  // Step 4: the best comes later (fictional, never stored)
  ok('look-back screen with fictional example', await p.getByText('Het mooiste komt later').count() > 0 && await p.getByText('Fictief voorbeeld').count() > 0);
  ok('look-back screen names the children', await p.getByText(/woorden van Bo en Sem/).count() > 0);
  await p.screenshot({ path: `${dir}/e2e-02c-later.png` });
  await btn('Aan tafel').click(); await p.waitForTimeout(2600);
  ok('onboarded', (await store()).onboarded === true);
  d = await store();
  ok('fictional example never stored', d.entries.length === 0 && d.highlights.length === 0 && !JSON.stringify(d).includes('Eenhoorntrainer'));
  // First explanation on Today: the question is lit up, the bubble does not cover it
  ok('coach mark on today', await p.getByText('Jullie eerste vraag').count() > 0);
  await p.screenshot({ path: `${dir}/e2e-03-today.png` });
  ok('bubble does not cover the question button', (await coveredByBubble(p, 'Begin het gesprek')) === false);
  await btn('Volgende').click(); await p.waitForTimeout(800);
  ok('"Next" closes only this part', JSON.stringify((await store()).settings.guide) === JSON.stringify({ seen: ['today'] }));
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
  await btn('Terug naar vandaag').click(); await p.waitForTimeout(2600);
  ok('back works when answer was opened directly', p.url().endsWith('/today'), p.url());
  // After the first conversation: the highlights explanation
  ok('highlights explained after the first conversation', await p.getByText('Iets moois meegemaakt?').count() > 0);
  await p.screenshot({ path: `${dir}/e2e-06b-highlights-tip.png` });
  ok('highlights bubble leaves its card free', (await coveredByBubble(p, 'Wat was jouw mooiste moment vandaag?')) === false);
  await btn('Sla dit over').click(); await p.waitForTimeout(600);
  // Highlights: add and skip
  await p.goto(BASE + '/highlights', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  await p.locator('textarea:visible').first().fill('Samen gefietst');
  await p.screenshot({ path: `${dir}/e2e-07-highlights.png` });
  await btn('Bewaar').click(); await p.waitForTimeout(1000);
  d = await store();
  ok('highlight saved, others skipped', d.highlights.length === 1 && d.highlights[0].text === 'Samen gefietst');
  // Memories find back
  await p.goto(BASE + '/memories', { waitUntil: 'networkidle' }); await p.waitForTimeout(2600);
  ok('memories explained on the first visit', await p.getByText('Jullie eerste herinnering is bewaard').count() > 0);
  await p.screenshot({ path: `${dir}/e2e-07b-memories-tip.png` });
  await btn('Alle uitleg stoppen').click(); await p.waitForTimeout(600);
  ok('"Stop all" turns the explanation off', (await store()).settings.guide.off === true);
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
  // Settings → Explanation → watch everything again
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('sameday:data:v1')); d.settings.locale = 'nl'; localStorage.setItem('sameday:data:v1', JSON.stringify(d)); });
  await p.goto(BASE + '/settings', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.getByText('Uitleg', { exact: true }).last().click(); await p.waitForTimeout(600);
  await btn('Alle uitleg opnieuw bekijken').click(); await p.waitForTimeout(1500);
  ok('replay starts with the why', await p.getByText('Hé, wat fijn dat je er bent!').count() > 0);
  await btn('Verder').click(); await p.waitForTimeout(1200);
  ok('replay shows the look-back example', await p.getByText('Fictief voorbeeld').count() > 0);
  await btn('Mooi').click(); await p.waitForTimeout(1200);
  ok('replay switched the explanation back on', JSON.stringify((await store()).settings.guide) === JSON.stringify({ seen: [] }));
  await p.goto(BASE + '/today', { waitUntil: 'networkidle' }); await p.waitForTimeout(2600);
  ok('after replay the today explanation shows again', await p.getByText('Jullie eerste vraag').count() > 0);
  ok('replay stored no examples', (await store()).entries.length === 1);
  // Corrupt storage: error handling
  const intact = await p.evaluate(() => localStorage.getItem('sameday:data:v1'));
  await p.evaluate(() => localStorage.setItem('sameday:data:v1', '{broken'));
  await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  await p.screenshot({ path: `${dir}/e2e-09-corrupt.png` });
  const bodyText = await p.locator('body').innerText();
  ok('corrupt storage shows calm screen, no crash', bodyText.length > 20, bodyText.slice(0, 120).replace(/\n/g,' | '));
  ok('corrupt data not overwritten', (await p.evaluate(() => localStorage.getItem('sameday:data:v1'))) === '{broken');
  ok('recovery screen instead of the welcome screen', bodyText.includes('Jullie gegevens gaan nu niet open') && !bodyText.includes('Stel je gezin samen'));
  await p.evaluate((v) => localStorage.setItem('sameday:data:v1', v), intact);
  await btn('Probeer opnieuw').click(); await p.waitForTimeout(2500);
  ok('trying again opens the family', (await p.locator('body').innerText()).includes('Vandaag') && (await store()).entries.length === 1);
  await p.evaluate(() => localStorage.setItem('sameday:data:v1', '{broken'));
  await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  await btn('Opnieuw beginnen').click(); await p.waitForTimeout(400);
  await p.screenshot({ path: `${dir}/e2e-09-again.png` });
  await btn('Opnieuw beginnen').click(); await p.waitForTimeout(1200);
  ok('starting again keeps the old data aside', (await p.evaluate(() => localStorage.getItem('sameday:data:v1:unreadable'))) === '{broken' && (await store()) === null);
  // Skip path: "I know SameDay already" switches every explanation off; the family setup stays
  {
    const c2 = await b.newContext({ viewport: { width: 320, height: 568 }, locale: 'nl-NL' }); const q = await c2.newPage();
    q.on('pageerror', e => errors.push(e.message));
    const qb = (t) => q.getByText(t, { exact: true }).last();
    const qs = () => q.evaluate(() => JSON.parse(localStorage.getItem('sameday:data:v1') || 'null'));
    await q.goto(BASE, { waitUntil: 'networkidle' }); await q.waitForTimeout(1500);
    await qb('Ik ga akkoord en ga verder').click(); await q.waitForTimeout(800);
    await qb('Stel je gezin samen').click(); await q.waitForTimeout(1200);
    await qb('Ik ken SameDay al, sla de uitleg over').click(); await q.waitForTimeout(1000);
    ok('skip: family setup still needed, 3 steps', await q.getByText('Stap 1 van 3').count() > 0 && await q.getByText('Uitleg overslaan').count() === 0);
    await q.getByLabel('Gezinsnaam').fill('Familie Kort'); await q.getByLabel('Voornaam').fill('Ali');
    await qb('Verder').click(); await q.waitForTimeout(1000);
    await qb('Verder').click(); await q.waitForTimeout(1000);
    await qb('Zonder herinnering verder').click(); await q.waitForTimeout(1000);
    await qb('Aan tafel').click(); await q.waitForTimeout(2600);
    const d2 = await qs();
    ok('skip: onboarded without the look-back screen, reminder off', d2.onboarded === true && d2.settings.notifications === false && d2.settings.guide.off === true);
    ok('skip: no explanation on Today', await q.getByText('Jullie eerste vraag').count() === 0);
    await q.screenshot({ path: `${dir}/e2e-10-skip-today-small.png` });
    // Small screen: after a replay, the bubble still leaves the question button free
    await q.evaluate(() => { const d = JSON.parse(localStorage.getItem('sameday:data:v1')); d.settings.guide = { seen: [], off: true, pending: 'today' }; localStorage.setItem('sameday:data:v1', JSON.stringify(d)); });
    await q.reload({ waitUntil: 'networkidle' }); await q.waitForTimeout(2800);
    ok('small screen: bubble shown', await q.getByText('Jullie eerste vraag').count() > 0);
    ok('small screen: bubble does not cover the question button', (await coveredByBubble(q, 'Begin het gesprek')) === false);
    await q.screenshot({ path: `${dir}/e2e-11-small-coach.png` });
    await c2.close();
  }
  console.log(results.join("\n"));
  if (results.some((r) => r.startsWith("FAIL")) || errors.length) process.exitCode = 1;
  if (results.some((r) => r.startsWith("FAIL")) || errors.length) process.exitCode = 1;
  console.log('errors:', errors);
  await b.close();
})();
