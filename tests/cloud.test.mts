import assert from 'node:assert/strict';
import type { AppData } from '@/domain/types';
import type { SameDayRepository } from '@/services/repositories/types';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { authProblem, createAuth, isCode, isEmail } from '@/services/cloud/auth';
import { createCloudService } from '@/services/cloud/service';
import { allKeys, createSyncedRepository, type SyncState } from '@/services/cloud/syncedRepository';

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const uuid = () => crypto.randomUUID();

/** In-memory repository with the same semantics as the real ones. */
function memRepo(initial: AppData | null = null) {
  let data = initial ? clone(initial) : null;
  const calls: string[] = [];
  let offline = false;
  const guard = (name: string) => {
    if (offline) throw new Error('offline');
    calls.push(name);
  };
  const repo: SameDayRepository = {
    kind: 'local',
    async load() {
      if (offline) throw new Error('offline');
      return data ? clone(data) : null;
    },
    async replaceAll(d) {
      guard('replaceAll');
      data = clone(d);
    },
    async saveFamily(family) {
      guard('saveFamily');
      data = { ...data!, family: clone(family) };
    },
    async saveSettings(_f, settings) {
      guard('saveSettings');
      data = { ...data!, settings: clone(settings) };
    },
    async saveEntry(_f, entry) {
      guard(`saveEntry:${entry.id}`);
      data = { ...data!, entries: [...data!.entries.filter((e) => e.id !== entry.id), clone(entry)] };
    },
    async saveHighlights(_f, date, hl) {
      guard(`saveHighlights:${date}`);
      data = { ...data!, highlights: [...data!.highlights.filter((h) => h.date !== date), ...clone(hl)] };
    },
    async saveMeta(_f, meta) {
      guard('saveMeta');
      data = { ...data!, ...clone(meta) };
    },
    async setOnboarded(onboarded) {
      guard('setOnboarded');
      data = { ...data!, onboarded };
    },
    async clear() {
      data = null;
    },
  };
  return { repo, calls, peek: () => data, setOffline: (v: boolean) => (offline = v) };
}

function memStore() {
  let s: SyncState | null = null;
  return { get: async () => s, set: async (v: SyncState) => void (s = clone(v)), peek: () => s };
}

// ── Validation and error mapping ─────────────────────────────────────────────
assert.ok(isEmail('ouder.a@example.test'));
assert.ok(!isEmail('geen-adres') && !isEmail('a@b') && !isEmail(' @x.nl'));
assert.ok(isCode('123456') && isCode(' 12345678 ') && !isCode('12345') && !isCode('12a456'));
assert.equal(authProblem({ status: 429 }), 'tooMany');
assert.equal(authProblem({ code: 'otp_expired', status: 403 }), 'wrongCode');
assert.equal(authProblem({ name: 'AuthRetryableFetchError' }), 'offline');
assert.equal(authProblem({ message: 'weird' }), 'unknown');

// ── Sign-in with a code (fake Supabase auth) ─────────────────────────────────
type Listener = (event: string, session: { user: { email: string } } | null) => void;
function fakeClient() {
  let session: { user: { email: string } } | null = null;
  const listeners = new Set<Listener>();
  const sent: string[] = [];
  const rpcs: string[] = [];
  const set = (s: typeof session) => {
    session = s;
    listeners.forEach((l) => l(s ? 'SIGNED_IN' : 'SIGNED_OUT', s));
  };
  const client = {
    auth: {
      async signInWithOtp({ email }: { email: string }) {
        sent.push(email);
        return { error: null };
      },
      async verifyOtp({ email, token }: { email: string; token: string }) {
        if (token !== '246810') return { error: { status: 403, code: 'otp_expired', message: 'Token has expired or is invalid' } };
        set({ user: { email } });
        return { error: null };
      },
      async getSession() {
        return { data: { session } };
      },
      onAuthStateChange(l: Listener) {
        listeners.add(l);
        return { data: { subscription: { unsubscribe: () => listeners.delete(l) } } };
      },
      async signOut() {
        set(null);
        return { error: null };
      },
    },
    async rpc(name: string) {
      rpcs.push(name);
      return { error: null };
    },
  };
  return { client: client as unknown as Parameters<typeof createAuth>[0], sent, rpcs };
}

{
  const { client, sent } = fakeClient();
  const auth = createAuth(client);
  assert.deepEqual(await auth.requestCode('fout'), { ok: false, problem: 'invalidEmail' });
  assert.deepEqual(await auth.requestCode('  Ouder.A@Example.test '), { ok: true });
  assert.deepEqual(sent, ['ouder.a@example.test'], 'address trimmed and lower-cased');
  assert.deepEqual(await auth.verifyCode('ouder.a@example.test', '12'), { ok: false, problem: 'invalidCode' });
  assert.deepEqual(await auth.verifyCode('ouder.a@example.test', '111111'), { ok: false, problem: 'wrongCode' });
  assert.equal(await auth.currentEmail(), null);
  assert.deepEqual(await auth.verifyCode('ouder.a@example.test', '246810'), { ok: true });
  assert.equal(await auth.currentEmail(), 'ouder.a@example.test');
  await auth.signOut();
  assert.equal(await auth.currentEmail(), null);
}

// ── Synced repository: local first, cloud copy when linked ───────────────────
const demo = createDemoData(DEFAULT_SETTINGS);
{
  const local = memRepo(demo);
  const cloud = memRepo(null);
  const store = memStore();
  let signedIn = true;
  const { repo, sync } = createSyncedRepository({ local: local.repo, cloud: () => (signedIn ? cloud.repo : null), store });
  const fid = demo.family!.id;

  // Not linked: nothing goes to the cloud.
  await repo.saveEntry(fid, demo.entries[0]);
  await sync.flush();
  assert.equal(cloud.calls.length, 0, 'nothing sent while not linked');

  // Linked: changes are sent, parents before children.
  await cloud.repo.replaceAll(local.peek()!);
  cloud.calls.length = 0;
  await sync.link(fid);
  await repo.saveEntry(fid, { ...demo.entries[1], answers: demo.entries[1].answers.map((a) => ({ ...a, answer: 'Nieuw fictief antwoord' })) });
  await repo.saveFamily({ ...demo.family!, name: 'Nieuwe naam' });
  await sync.flush();
  assert.equal(cloud.peek()!.family!.name, 'Nieuwe naam');
  assert.ok(cloud.peek()!.entries.find((e) => e.id === demo.entries[1].id)!.answers.every((a) => a.answer === 'Nieuw fictief antwoord'));
  assert.equal(store.peek()!.dirty.length, 0);
  assert.ok(store.peek()!.lastSyncedAt);
  assert.ok(!JSON.stringify(store.peek()).includes('fictief'), 'the queue holds ids only, no answers');

  // Offline: saved locally, marked, sent later. Nothing is lost.
  cloud.setOffline(true);
  await repo.saveHighlights(fid, '2026-12-01', [{ date: '2026-12-01', memberId: demo.family!.members[0].id, text: 'Fictief hoogtepunt' }]);
  await sync.flush();
  assert.equal(local.peek()!.highlights.filter((h) => h.date === '2026-12-01').length, 1, 'saved on the phone');
  assert.deepEqual(store.peek()!.dirty, ['highlights:2026-12-01'], 'still waiting');
  assert.match(sync.getSnapshot().lastError ?? '', /offline/);
  cloud.setOffline(false);
  await sync.flush();
  assert.equal(store.peek()!.dirty.length, 0);
  assert.equal(cloud.peek()!.highlights.filter((h) => h.date === '2026-12-01').length, 1, 'sent once online');
  assert.equal(sync.getSnapshot().lastError, null);

  // Signed out: marks wait until someone signs in again.
  signedIn = false;
  await repo.setOnboarded(true);
  await sync.flush();
  assert.deepEqual(store.peek()!.dirty, ['onboarded']);
  signedIn = true;
  await sync.flush();
  assert.equal(cloud.peek()!.onboarded, true);

  // The queue survives an app restart (new repository, same store).
  cloud.setOffline(true);
  await repo.saveSettings(fid, { ...demo.settings, reminderTime: '19:45' });
  const restarted = createSyncedRepository({ local: local.repo, cloud: () => cloud.repo, store });
  cloud.setOffline(false);
  await restarted.sync.flush();
  assert.equal(cloud.peek()!.settings.reminderTime, '19:45');

  // Same family stored again (data upgrade): everything is sent again.
  await repo.replaceAll(local.peek()!);
  assert.equal(store.peek()!.familyId, fid);
  await sync.flush();
  assert.equal(store.peek()!.dirty.length, 0);

  // Another family (new start or example family): the link stops.
  const other = createDemoData(DEFAULT_SETTINGS);
  other.family!.id = uuid();
  await repo.replaceAll(other);
  assert.equal(store.peek()!.familyId, null, 'a new family is never sent into the old cloud family');

  // Erase on this phone: link stops, cloud is untouched.
  await sync.link(fid);
  const before = JSON.stringify(cloud.peek());
  await repo.clear();
  assert.equal(store.peek()!.familyId, null);
  assert.equal(JSON.stringify(cloud.peek()), before);
}

assert.equal(allKeys(demo).filter((k) => k.startsWith('entry:')).length, demo.entries.length);

// ── Cloud service: upload, restore, sign-out, account deletion ───────────────
{
  const { client, rpcs } = fakeClient();
  const local = memRepo(demo);
  const cloud = memRepo(null);
  const store = memStore();
  const svc = createCloudService({ local: local.repo, client, cloudRepo: cloud.repo, store, newId: uuid });

  await svc.auth.requestCode('ouder.a@example.test');
  assert.deepEqual(await svc.auth.verifyCode('ouder.a@example.test', '246810'), { ok: true });
  assert.equal(await svc.cloudFamily(), null);

  // Upload: the demo family has non-UUID ids, renewed on the phone as well.
  const res = await svc.upload();
  assert.equal(res.status, 'done');
  const phone = local.peek()!;
  assert.match(phone.family!.id, /^[0-9a-f-]{36}$/, 'phone has the cloud ids now');
  assert.equal(phone.family!.id, cloud.peek()!.family!.id);
  assert.equal(store.peek()!.familyId, phone.family!.id);
  const answers = (d: AppData) => d.entries.flatMap((e) => e.answers.map((a) => a.answer ?? '')).sort();
  assert.deepEqual(answers(phone), answers(demo), 'no answer lost or changed on the phone');
  assert.deepEqual(answers(cloud.peek()!), answers(demo));

  // A second upload never overwrites the cloud.
  await sync_unlinked(svc);
  assert.equal((await svc.upload()).status, 'cloudNotEmpty');

  // New phone: restore only onto an empty phone.
  assert.equal(await svc.restore(), 'deviceNotEmpty');
  const newPhone = memRepo(null);
  const svc2 = createCloudService({ local: newPhone.repo, client, cloudRepo: cloud.repo, store: memStore(), newId: uuid });
  assert.equal(await svc2.restore(), 'done');
  assert.deepEqual(answers(newPhone.peek()!), answers(demo));

  // Sign out: local data stays, link stops.
  await svc.auth.signOut();
  assert.equal(await svc.auth.currentEmail(), null);
  assert.ok(local.peek()!.family, 'local data kept after sign-out');
  assert.equal(store.peek()!.familyId, null);

  // Account deletion calls the database function and keeps the phone data.
  await svc.auth.verifyCode('ouder.a@example.test', '246810');
  assert.deepEqual(await svc.auth.deleteAccount(), { ok: true });
  assert.deepEqual(rpcs, ['delete_my_account']);
  assert.equal(await svc.auth.currentEmail(), null);
  assert.ok(local.peek()!.family, 'phone data kept after account deletion');
}

async function sync_unlinked(svc: ReturnType<typeof createCloudService>) {
  await svc.sync.unlink();
}

console.log('cloud tests passed');

// ── A failed upload removes its own half-finished cloud copy ─────────────────
{
  const { client } = fakeClient();
  const local = memRepo(demo);
  const cloud = memRepo(null);
  const discarded: string[] = [];
  const realReplaceAll = cloud.repo.replaceAll;
  // Family created, then an answer is refused halfway.
  cloud.repo.replaceAll = async (d) => {
    await realReplaceAll({ ...d, entries: [] });
    throw Object.assign(new Error('new row violates check constraint'), { code: '23514' });
  };
  const svc = createCloudService({
    local: local.repo,
    client,
    cloudRepo: cloud.repo,
    store: memStore(),
    newId: uuid,
    discardCloudFamily: async (id) => {
      discarded.push(id);
      await cloud.repo.clear();
    },
  });
  const res = await svc.upload();
  assert.equal(res.status, 'failed');
  assert.equal(discarded.length, 1, 'partial cloud family removed');
  assert.equal(cloud.peek(), null);
  assert.deepEqual(local.peek(), clone(demo), 'phone data untouched by a failed upload');
  cloud.repo.replaceAll = realReplaceAll;
  assert.equal((await svc.upload()).status, 'done', 'retry starts clean');
  console.log('cloud rollback tests passed');
}
