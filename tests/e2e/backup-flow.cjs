/**
 * End-to-end check of backup and restore in the web build (Dutch UI), with
 * the fictional example family: make an encrypted backup, wipe everything,
 * restore it from the welcome screen (wrong code, damaged file, right code).
 *
 * Run: start the web dev server (npx expo start --web), then
 *   node tests/e2e/backup-flow.cjs
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const dir = process.env.SHOTS_DIR || require('os').tmpdir();
const BASE = process.env.BASE_URL || 'http://localhost:8081';
const results = []; const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'nl-NL', acceptDownloads: true });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  p.on('dialog', (d) => d.accept());
  const btn = (t) => p.getByText(t, { exact: true }).last();
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('sameday:data:v1') || 'null'));
  await p.goto(BASE, { waitUntil: 'networkidle', timeout: 240000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await btn('Ik ga akkoord en ga verder').click(); await p.waitForTimeout(800);
  await btn('Bekijk het voorbeeldgezin').click(); await p.waitForTimeout(1500);
  const original = await store();
  ok('example family loaded', original && original.entries.length > 0);

  // Make a backup.
  await p.goto(BASE + '/settings', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  await btn('Back-up en herstel').click(); await p.waitForTimeout(600);
  ok('settings shows "no backup yet"', (await p.getByText('Nog geen back-up gemaakt').count()) > 0);
  await btn('Back-up maken').click(); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${dir}/backup-01-make.png` });
  const code = await p.evaluate(() => localStorage.getItem('sameday:backupcode:v1'));
  ok('recovery code made (25 characters)', !!code && code.length === 25);
  const make = p.getByText('Back-up maken', { exact: true }).last();
  ok('button waits for "written down"', (await make.evaluate((el) => el.closest('[aria-disabled]')?.getAttribute('aria-disabled'))) === 'true');
  // "Copy code" puts the formatted code on the clipboard.
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await btn('Kopieer code').click(); await p.waitForTimeout(400);
  const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  ok('copy puts the code on the clipboard', clip.replace(/-/g, '') === code && (await p.getByText('Gekopieerd', { exact: true }).count()) > 0, clip);
  // "Mail the code to myself" opens the family's own mail app with the code; nothing is sent by SameDay.
  await p.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return null; }; });
  await btn('Mail de code naar mezelf').click(); await p.waitForTimeout(400);
  const mailUrl = await p.evaluate(() => window.__opened[0] || '');
  const mailBody = decodeURIComponent((mailUrl.split('body=')[1] || ''));
  ok('mail opens with the code and no recipient', mailUrl.startsWith('mailto:?') && mailBody.replace(/-/g, '').includes(code) && !/Sanne|Ruben|Noor|Daan|Lieke/.test(mailBody));
  await btn('Ik heb de herstelcode opgeschreven of bewaard').click(); await p.waitForTimeout(300);
  const [download] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), make.click()]);
  const file = path.join(dir, download.suggestedFilename());
  await download.saveAs(file); await p.waitForTimeout(800);
  ok('file name', /^sameday-backup-\d{4}-\d{2}-\d{2}\.sameday$/.test(download.suggestedFilename()), download.suggestedFilename());
  const text = fs.readFileSync(file, 'utf8');
  ok('file is encrypted (no names, no answers)', !original.family.members.some((m) => text.includes(m.firstName)) && !text.includes(original.entries[0].answers.find((a) => a.answer)?.answer));
  ok('last backup date recorded', !!(await store()).settings.lastBackupAt);
  await p.screenshot({ path: `${dir}/backup-02-done.png` });

  // Wipe everything (as on a new phone).
  await p.evaluate(() => localStorage.clear()); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await btn('Ik ga akkoord en ga verder').click(); await p.waitForTimeout(800);
  await btn('Back-up terugzetten').click(); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${dir}/backup-03-restore.png` });

  // A damaged file is refused before anything changes.
  const damaged = path.join(dir, 'damaged.sameday');
  const c = JSON.parse(text); c.data = c.data.slice(0, 40) + (c.data[40] === 'A' ? 'B' : 'A') + c.data.slice(41);
  fs.writeFileSync(damaged, JSON.stringify(c));
  let [chooser] = await Promise.all([p.waitForEvent('filechooser'), btn('Back-upbestand kiezen').click()]);
  await chooser.setFiles(damaged); await p.waitForTimeout(1000);
  ok('damaged file refused', (await p.getByText(/beschadigd of onvolledig/).count()) > 0);
  const notBackup = path.join(dir, 'notes.txt'); fs.writeFileSync(notBackup, 'hallo');
  [chooser] = await Promise.all([p.waitForEvent('filechooser'), btn('Back-upbestand kiezen').click()]);
  await chooser.setFiles(notBackup); await p.waitForTimeout(800);
  ok('other file refused', (await p.getByText(/geen back-upbestand van SameDay/).count()) > 0);

  // Right file, wrong code first.
  [chooser] = await Promise.all([p.waitForEvent('filechooser'), btn('Back-upbestand kiezen').click()]);
  await chooser.setFiles(file); await p.waitForTimeout(800);
  const field = p.getByLabel('Herstelcode').last();
  const wrong = code.slice(0, 24) + (code[24] === 'A' ? 'B' : 'A');
  await field.fill(wrong); await btn('Back-up openen').click(); await p.waitForTimeout(1500);
  ok('typo caught', (await p.getByText(/tikfout/).count()) > 0);
  // A valid code (correct check character) that belongs to another backup.
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const body = 'ABCDEFGHJKMNPQRSTVWXYZ01';
  const check = A[[...body].reduce((n, ch, i) => n + (2 * i + 1) * A.indexOf(ch), 0) % 32];
  await field.fill(body + check); await btn('Back-up openen').click(); await p.waitForTimeout(2500);
  ok('wrong code refused', (await p.getByText(/past niet bij deze back-up/).count()) > 0);
  ok('nothing stored before confirming', (await store()) === null);
  // Right code, typed loosely.
  const loose = code.toLowerCase().replace(/(.{5})/g, '$1 ').trim();
  await field.fill(loose); await btn('Back-up openen').click(); await p.waitForTimeout(3000);
  await p.screenshot({ path: `${dir}/backup-04-summary.png` });
  ok('summary shows the family', (await p.getByText(original.family.name, { exact: true }).count()) > 0);
  await btn('Terugzetten').click(); await p.waitForTimeout(2000);
  await p.screenshot({ path: `${dir}/backup-05-restored.png` });
  const restored = await store();
  const strip = (d) => { const x = JSON.parse(JSON.stringify(d)); delete x.settings.lastBackupAt; return x; };
  ok('everything restored exactly', JSON.stringify(strip(restored)) === JSON.stringify(strip(original)));
  ok('recovery code kept for later backups', (await p.evaluate(() => localStorage.getItem('sameday:backupcode:v1'))) === code);
  await btn('Verder').click(); await p.waitForTimeout(1500);
  ok('lands on Today', p.url().endsWith('/today'), p.url());
  await b.close();
  console.log(results.join('\n'));
  console.log('errors:', JSON.stringify(errors));
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
