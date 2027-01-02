// Test van de publicatielogica zonder netwerk: nep-API en nep-hosting.
// node --test 'social-media/tests/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SM = join(fileURLToPath(import.meta.url), '../..');
const dir = mkdtempSync(join(tmpdir(), 'smq-'));
// Eigen uitgangssituatie, los van de echte wachtrij: P01 wacht nog (in werkelijkheid is hij al handmatig geplaatst)
// en R2 wacht op 11 december; niets anders staat op of vóór 11 december klaar.
const real = JSON.parse(readFileSync(join(SM, 'content/queue.json'), 'utf8'));
const items = Object.fromEntries(Object.entries(real.items).filter(([id, it]) => !['P01', 'R2'].includes(id) && it.date > '2026-12-11'));
items.P01 = { id: 'P01', date: '2026-12-10', time: '15:00Z', kind: 'carousel', status: 'pending', log: [] };
items.R2 = { id: 'R2', date: '2026-12-11', time: '15:00Z', kind: 'reel', status: 'pending', log: [] };
writeFileSync(join(dir, 'queue.json'), JSON.stringify({ items }));
process.env.SM_STATE_DIR = dir;
const { applyCommands, loadQueue, saveQueue } = await import('../generator/queue.mjs');
const { run } = await import('../generator/publish.mjs');

function fakes({ failOn = null } = {}) {
  const calls = [];
  let n = 0;
  const client = {
    calls,
    async call(method, path, params = {}) {
      calls.push([method, path, params]);
      if (failOn && path.includes(failOn)) throw new Error('nep-fout');
      if (path === '/me/content_publishing_limit') return { data: [{ quota_usage: 0, config: { quota_total: 50 } }] };
      if (path === '/me/media' && method === 'GET') return { data: [] };
      if (path === '/me/media') return { id: `c${++n}` };
      if (path === '/me/media_publish') return { id: `m${++n}` };
      if (method === 'GET') return { permalink: `https://instagram.example/p/${n}`, timestamp: '2026-12-10T15:00:00Z' };
      return {};
    },
    async waitReady() {},
    async sleep() {},
  };
  const host = { put: async (f, name) => `https://media.example/${name}`, remove: async () => {} };
  return { client, host };
}
const P01 = () => loadQueue().items.P01;

test('droge run zonder PUBLISHING_ENABLED: niets verstuurd', async () => {
  applyCommands('/approve P01', 'test');
  const { client, host } = fakes();
  const r = await run({ live: true, now: new Date('2026-12-10T16:00:00Z'), env: {}, client, host, log: () => {} });
  assert.equal(r.dryRun, true);
  assert.equal(client.calls.length, 0);
  assert.equal(P01().status, 'approved');
});

test('noodstop blokkeert publiceren', async () => {
  applyCommands('/stop', 'test');
  const { client, host } = fakes();
  const r = await run({ live: true, now: new Date('2026-12-10T16:00:00Z'), env: { PUBLISHING_ENABLED: 'true' }, client, host, log: () => {} });
  assert.equal(r.dryRun, true);
  assert.equal(client.calls.length, 0);
  applyCommands('/resume', 'test');
});

test('niet goedgekeurd of nog niet aan de beurt: niets', async () => {
  const { client, host } = fakes();
  const r = await run({ live: true, now: new Date('2026-12-10T14:00:00Z'), env: { PUBLISHING_ENABLED: 'true' }, client, host, log: () => {} });
  assert.deepEqual(r.published, []);
  assert.equal(client.calls.length, 0);
});

test('carrousel publiceren, en een tweede run publiceert niet opnieuw', async () => {
  const { client, host } = fakes();
  const r = await run({ live: true, now: new Date('2026-12-10T16:00:00Z'), env: { PUBLISHING_ENABLED: 'true' }, client, host, log: () => {} });
  assert.deepEqual(r.published, ['P01']);
  assert.equal(P01().status, 'published');
  assert.ok(P01().publish.permalink);
  assert.ok(client.calls.some(([, , p]) => p.media_type === 'CAROUSEL'));
  const again = fakes();
  const r2 = await run({ live: true, now: new Date('2026-12-10T17:00:00Z'), env: { PUBLISHING_ENABLED: 'true' }, ...again, log: () => {} });
  assert.deepEqual(r2.published, []);
  assert.equal(again.client.calls.filter(([m, p]) => p === '/me/media_publish').length, 0);
});

test('fout wordt vastgelegd als failed en niet automatisch herhaald', async () => {
  applyCommands('/approve R2', 'test');
  const { client, host } = fakes({ failOn: 'media_publish' });
  await run({ live: true, now: new Date('2026-12-11T16:00:00Z'), env: { PUBLISHING_ENABLED: 'true', AUTO_KINDS: 'carousel,reel' }, client, host, log: () => {} });
  const r2 = loadQueue().items.R2;
  assert.equal(r2.status, 'failed');
  assert.match(r2.errors.at(-1).message, /nep-fout/);
  const again = fakes();
  await run({ live: true, now: new Date('2026-12-11T17:00:00Z'), env: { PUBLISHING_ENABLED: 'true', AUTO_KINDS: 'carousel,reel' }, ...again, log: () => {} });
  assert.equal(again.client.calls.length, 0);
});

test('alleen commando’s, geen andere tekst; onbekende id wordt gemeld', () => {
  const rep = applyCommands('hallo\n/approve ZZZ\nrm -rf /', 'test');
  assert.deepEqual(rep, ['ZZZ: onbekend, niets gedaan']);
});

test('mediahost: alleen goedgekeurde items en alleen bestanden uit output/', async () => {
  const { assertUploadable } = await import('../generator/publish.mjs');
  const ok = join(SM, 'output/posts/P01/01-cover.jpg');
  assert.throws(() => assertUploadable({ id: 'X', status: 'pending' }, ok), /niet goedgekeurd/);
  assert.throws(() => assertUploadable({ id: 'X', status: 'rejected' }, ok), /niet goedgekeurd/);
  assert.throws(() => assertUploadable({ id: 'X', status: 'approved' }, join(SM, 'content/queue.json')), /buiten output/);
  assert.throws(() => assertUploadable({ id: 'X', status: 'approved' }, join(SM, 'output/../../.env')), /buiten output/);
  assert.throws(() => assertUploadable({ id: 'X', status: 'approved' }, join(SM, 'output/manifest.json')), /JPEG of MP4/);
  assert.doesNotThrow(() => assertUploadable({ id: 'X', status: 'approved' }, ok));
});

test('voorraadteller telt aaneengesloten goedgekeurde dagen', async () => {
  const { stockDays } = await import('../generator/queue.mjs');
  const it = (date, status) => ({ date, status });
  const items = { a: it('2026-12-10', 'approved'), b: it('2026-12-11', 'approved'), c: it('2026-12-12', 'pending'), d: it('2026-12-13', 'approved') };
  assert.equal(stockDays(items, '2026-12-10'), 2);
  assert.equal(stockDays(items, '2026-12-09'), 0);
});

test('standaard alleen carrousels: Reels, Story-beelden en te late items blijven handwerk', async () => {
  const { saveQueue } = await import('../generator/queue.mjs');
  const q = loadQueue();
  // Alleen de testitems: echte goedkeuringen rond deze datum mogen de uitkomst niet beïnvloeden.
  for (const id of Object.keys(q.items)) if (q.items[id].date >= '2026-12-16' && q.items[id].date <= '2026-12-21') delete q.items[id];
  q.items.T1 = { id: 'T1', date: '2026-12-20', time: '19:00Z', kind: 'reel', status: 'approved', log: [] };
  q.items.T2 = { id: 'T2', date: '2026-12-20', time: '16:00Z', kind: 'story', slot: 'story', status: 'approved', log: [] };
  q.items.T3 = { id: 'T3', date: '2026-12-17', time: '15:00Z', kind: 'carousel', status: 'approved', log: [] };
  saveQueue(q);
  const lines = [];
  const { client, host } = fakes();
  const r = await run({ live: true, now: new Date('2026-12-20T20:00:00Z'), env: { PUBLISHING_ENABLED: 'true', AUTO_KINDS: '' }, client, host, log: (l) => lines.push(l) });
  assert.deepEqual(r.published, []);
  assert.equal(client.calls.length, 0);
  assert.ok(lines.some((l) => /T1: reel wordt met de hand/.test(l)));
  assert.ok(lines.some((l) => /T2: Story wordt met de hand/.test(l)));
  assert.ok(lines.some((l) => /T3: gepland op 2026-12-17, te laat/.test(l)));
});

test('juiste officiële API per type token (Instagram-login of system-user token)', async () => {
  const { makeClient } = await import('../generator/publish.mjs');
  const seen = [];
  const fetchImpl = async (url, opts) => { seen.push([String(url).split('?')[0], opts?.method ?? 'GET']); return { ok: true, json: async () => ({ id: 'x' }) }; };
  await makeClient({ token: 'IGtest', fetchImpl }).call('POST', '/me/media', { caption: 'a' });
  await makeClient({ token: 'EAAtest', igUserId: '17841400000000000', fetchImpl }).call('POST', '/me/media_publish', { creation_id: '1' });
  await makeClient({ token: 'EAAtest', igUserId: '17841400000000000', fetchImpl }).call('GET', '/me', { fields: 'username' });
  await makeClient({ token: 'EAAtest', igUserId: '17841400000000000', fetchImpl }).call('GET', '/123/insights', { metric: 'reach' });
  assert.match(seen[0][0], /^https:\/\/graph\.instagram\.com\/v[\d.]+\/me\/media$/);
  assert.match(seen[1][0], /^https:\/\/graph\.facebook\.com\/v[\d.]+\/17841400000000000\/media_publish$/);
  assert.match(seen[2][0], /^https:\/\/graph\.facebook\.com\/v[\d.]+\/17841400000000000$/);
  assert.match(seen[3][0], /\/123\/insights$/);
  assert.throws(() => makeClient({ token: 'EAAtest', igUserId: '' }), /IG_USER_ID/);
});

test('mediahost-controle: schrijft een tekstbestand en ruimt het op; meldt een geweigerde token duidelijk', async () => {
  const { makeHost } = await import('../generator/publish.mjs');
  const calls = [];
  const ok = (json) => ({ ok: true, status: 200, json: async () => json });
  const good = makeHost({ repo: 'o/m', token: 't', base: 'https://x', fetchImpl: async (url, o) => { calls.push([o.method, url]); return o.method === 'PUT' ? ok({ content: { sha: 'abc' } }) : ok({}); } });
  assert.match(await good.check(), /gelukt/);
  assert.deepEqual(calls.map((c) => c[0]), ['PUT', 'DELETE']);
  assert.ok(calls.every((c) => /\/repos\/o\/m\/contents\/media\/check-\d+\.txt$/.test(c[1])));
  const bad = makeHost({ repo: 'o/m', token: 't', base: 'https://x', fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({ message: 'Resource not accessible by personal access token' }) }) });
  await assert.rejects(bad.check(), /HTTP 403: Resource not accessible/);
});

test('proef zonder publiceren: zet dia\'s klaar, roept media_publish nooit aan en laat de wachtrij ongemoeid', async () => {
  const { saveQueue } = await import('../generator/queue.mjs');
  const { verifyItem } = await import('../generator/publish.mjs');
  const q = loadQueue();
  const id = Object.values(q.items).find((i) => i.kind === 'carousel' && i.status === 'approved' && i.date > '2026-12-12')?.id;
  assert.ok(id, 'er is een goedgekeurde carrousel om mee te testen');
  const before = JSON.stringify(loadQueue().items[id]);
  const { client, host } = fakes();
  const lines = [];
  const r = await verifyItem(id, { env: { PUBLISHING_ENABLED: 'true' }, client, host, log: (l) => lines.push(l) });
  assert.ok(r.ok && r.children > 1);
  assert.ok(!client.calls.some(([, path]) => path.includes('media_publish')), 'nooit publiceren');
  assert.equal(JSON.stringify(loadQueue().items[id]), before);
  assert.ok(lines.some((l) => /NIET gepubliceerd/.test(l)));
  await assert.rejects(verifyItem(id, { env: { PUBLISHING_ENABLED: 'false' }, client, host }), /PUBLISHING_ENABLED/);
  saveQueue(q);
});

test('campagne-Story: na goedkeuring automatisch, één keer, en een fout raakt de feedpost niet', async () => {
  const q = loadQueue();
  const { saveQueue } = await import('../generator/queue.mjs');
  q.add({ id: 'S270101', date: '2027-01-01', time: '15:00Z', kind: 'story', slot: 'story' });
  saveQueue(q);
  const env = { PUBLISHING_ENABLED: 'true' };
  const now = new Date('2027-01-01T15:10:00Z');
  let f = fakes();
  await run({ live: true, now, only: ['S270101'], env, client: f.client, host: f.host, log: () => {} });
  assert.ok(!f.client.calls.some((c) => c[0] === 'POST'), 'zonder goedkeuring niets');
  applyCommands('/approve S270101', 'eigenaar');
  f = fakes();
  const res = await run({ live: true, now, only: ['S270101'], env, client: f.client, host: f.host, log: () => {} });
  assert.deepEqual(res.published, ['S270101']);
  assert.equal(f.client.calls.find((c) => c[0] === 'POST' && c[1] === '/me/media')[2].media_type, 'STORIES');
  f = fakes();
  await run({ live: true, now, only: ['S270101'], env, client: f.client, host: f.host, log: () => {} });
  assert.ok(!f.client.calls.some((c) => c[0] === 'POST'), 'nooit dubbel');
});

test('media_publish geeft een fout maar de post staat online: published, nooit opnieuw geplaatst', async () => {
  const caption = readFileSync(join(SM, 'output/posts/P01/caption.txt'), 'utf8').trim();
  const reset = (extra = {}) => {
    const q = loadQueue();
    q.items.P01 = { id: 'P01', date: '2026-12-10', time: '15:00Z', kind: 'carousel', status: 'approved', log: [], ...extra };
    saveQueue(q);
  };
  const go = async ({ state, online, now = '2026-12-10T16:00:00Z' }) => {
    const { client, host } = fakes({ failOn: 'media_publish' });
    const base = client.call;
    client.call = async (method, path, params) => {
      const r = await base(method, path, params);
      if (method === 'GET' && params?.fields === 'status_code') { if (!state) throw new Error('limiet'); return { status_code: state }; }
      if (method === 'GET' && path === '/me/media') return { data: online ? [{ id: 'echt', caption, permalink: 'https://instagram.example/p/echt', timestamp: 't' }] : [] };
      return r;
    };
    await run({ live: true, now: new Date(now), env: { PUBLISHING_ENABLED: 'true' }, client, host, log: () => {} });
    return client.calls.filter((c) => c[1] === '/me/media_publish').length;
  };
  reset();
  assert.equal(await go({ state: 'PUBLISHED', online: true }), 1);
  assert.equal(P01().status, 'published');
  assert.equal(P01().publish.mediaId, 'echt');
  reset();
  assert.equal(await go({ state: 'FINISHED', online: false }), 1);
  assert.equal(P01().status, 'failed');
  reset();
  await go({ state: null, online: false });
  assert.match(P01().errors.at(-1).message, /kijk op het profiel/);
  // Later alsnog teruggevonden bij een volgende run.
  const q = loadQueue();
  q.items.P02T = { id: 'P02T', date: '2026-12-10', time: '15:00Z', kind: 'carousel', status: 'approved', log: [] };
  q.items.P01.publish = { containerId: 'c1' };
  saveQueue(q);
  await go({ state: 'FINISHED', online: true });
  assert.equal(P01().status, 'published');
  assert.equal(P01().publish.mediaId, 'echt');
});

test('autoOnce: één Reel op één dag, met omslag, en nooit als hij al online staat', async () => {
  const caption = readFileSync(join(SM, 'output/reels/R17/caption.txt'), 'utf8').trim();
  const go = async ({ autoOnce = '2026-12-05', now = '2026-12-05T19:01:00Z', media = { data: [] } } = {}) => {
    const q = loadQueue();
    for (const i of Object.values(q.items)) if (i.id !== 'R17' && i.status === 'approved') i.status = 'pending';
    q.items.R17 = { id: 'R17', date: '2026-12-05', time: '19:00Z', kind: 'reel', slot: 'feed', status: 'approved', log: [], autoOnce };
    saveQueue(q);
    const { client, host } = fakes();
    const base = client.call;
    client.call = async (method, path, params) => {
      const r = await base(method, path, params);
      if (method === 'GET' && path === '/me/media') { if (!media) throw new Error('limiet'); return media; }
      return r;
    };
    await run({ live: true, now: new Date(now), env: { PUBLISHING_ENABLED: 'true' }, client, host, log: () => {} });
    return { calls: client.calls, n: client.calls.filter((c) => c[1] === '/me/media_publish').length, status: loadQueue().items.R17.status };
  };
  const ok = await go();
  assert.equal(ok.n, 1);
  assert.equal(ok.status, 'published');
  const made = ok.calls.find((c) => c[2]?.media_type === 'REELS')[2];
  assert.match(made.cover_url, /\.jpg$/);
  assert.equal((await go({ autoOnce: null })).n, 0);
  assert.equal((await go({ now: '2026-12-05T15:30:00Z' })).n, 0);
  assert.equal((await go({ now: '2026-12-06T15:30:00Z' })).n, 0);
  const there = await go({ media: { data: [{ id: 'x', caption, permalink: 'p', timestamp: 't' }] } });
  assert.deepEqual([there.n, there.status], [0, 'published']);
  const unknown = await go({ media: null });
  assert.deepEqual([unknown.n, unknown.status], [0, 'approved']);
});
