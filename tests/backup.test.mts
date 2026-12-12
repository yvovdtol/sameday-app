import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import {
  _fingerprint,
  BACKUP_SCHEMA,
  BACKUP_VERSION,
  BackupOpenError,
  backupFileName,
  backupSummary,
  createBackupFile,
  formatRecoveryCode,
  generateRecoveryCode,
  isValidRecoveryCode,
  normalizeRecoveryCode,
  openBackupFile,
  parseBackupFile,
  sealBackup,
} from '@/domain/backup';
import { backupNudgeDue } from '@/domain/family';
import type { AppData } from '@/domain/types';
import { finishInterruptedRestore, replaceDataSafely, restoreCopyKey } from '@/services/backup/safeReplace';
import { getOrCreateRecoveryCode, getRecoveryCode, clearRecoveryCode, setRecoveryCode } from '@/services/backup/recoveryCode';
import { nextBackupReminder } from '@/utils/time';
import { createLocalRepository } from '@/services/repositories/localRepository';
import type { SameDayRepository } from '@/services/repositories/types';
import { createDataCipher, ENCRYPTED_PREFIX } from '@/services/storage/dataCipher';

const random = async (n: number) => crypto.getRandomValues(new Uint8Array(n));
const plain = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const reason = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (err) {
    assert.ok(err instanceof BackupOpenError, `expected BackupOpenError, got ${String(err)}`);
    return err.reason;
  }
  assert.fail('expected the backup to be refused');
};

// --- recovery code ---
const code = await generateRecoveryCode(random);
assert.equal(code.length, 25);
assert.ok(isValidRecoveryCode(code));
assert.match(formatRecoveryCode(code), /^[0-9A-Z]{5}(-[0-9A-Z]{5}){4}$/);
assert.ok(!/[ILOU]/.test(code), 'no look-alike letters');
// Typing is forgiving: lower case, spaces, dashes, O for 0 and I/L for 1.
const typed = formatRecoveryCode(code).toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o').replace(/1/g, 'l');
assert.equal(normalizeRecoveryCode(typed), code);
assert.ok(isValidRecoveryCode(typed));
// One wrong character or a missing one is caught by the check character.
const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
for (let i = 0; i < 25; i++) {
  for (const ch of ALPHA) {
    if (ch !== code[i]) assert.ok(!isValidRecoveryCode(code.slice(0, i) + ch + code.slice(i + 1)), `typo at ${i}`);
  }
}
assert.ok(!isValidRecoveryCode(code.slice(0, 24)));
assert.ok(!isValidRecoveryCode(''));
// Different every time.
assert.notEqual(await generateRecoveryCode(random), code);

// --- round trip with all data (fictional example family) ---
const data = migrateData(createDemoData(DEFAULT_SETTINGS)).data;
data.specialDays = [{ id: 's1', kind: 'vacation', title: 'Zomer', date: '2026-07-01', until: '2026-07-14' }];
data.questionOverrides = { '2026-12-13': data.entries[0].questionId };
data.settings = { ...data.settings, notifications: true, reminderTime: '19:15', backupReminderSince: '2026-11-01' };
data.highlights[0] = { ...data.highlights[0], favorite: true };
const access = { trialStartedAt: '2027-03-01T10:00:00.000Z', lastSeenAt: '2027-03-05T10:00:00.000Z' };
const now = new Date('2026-12-12T12:00:00Z');
const file = await createBackupFile({ data, access, appVersion: '1.0.0', now }, code, random);
for (const m of data.family!.members) assert.ok(!file.includes(m.firstName), 'names are not readable in the file');
assert.ok(!file.includes(data.highlights[0].text), 'highlights are not readable');
const opened = await openBackupFile(file, typed);
assert.deepEqual(opened.data, plain(data), 'everything comes back exactly');
assert.deepEqual(opened.access, access);
assert.equal(opened.createdAt, now.toISOString());
assert.equal(opened.appVersion, '1.0.0');
assert.equal(backupFileName('2026-12-12'), 'sameday-backup-2026-12-12.sameday');
const sum = backupSummary(opened.data);
assert.equal(sum.evenings, data.entries.length);
assert.equal(sum.highlights, data.highlights.length);
// Same data, same code: a different file each time (fresh salt and nonce).
assert.notEqual(await createBackupFile({ data, access, appVersion: '1.0.0', now }, code, random), file);

// --- wrong code, typos, damage, other files ---
const other = await generateRecoveryCode(random);
assert.equal(await reason(openBackupFile(file, other)), 'wrongCode');
assert.equal(await reason(openBackupFile(file, code.slice(0, 20))), 'invalidCode');
const c = JSON.parse(file);
const flip = (s: string, i: number) => s.slice(0, i) + (s[i] === 'A' ? 'B' : 'A') + s.slice(i + 1);
assert.equal(await reason(openBackupFile(JSON.stringify({ ...c, data: flip(c.data, 40) }), code)), 'damaged');
assert.equal(await reason(openBackupFile(file.slice(0, file.length - 30), code)), 'damaged', 'cut off');
assert.equal(await reason(openBackupFile(file.slice(0, 200), code)), 'damaged');
assert.equal(await reason(openBackupFile('{"format":"sameday-export","version":1}', code)), 'notBackup');
assert.equal(await reason(openBackupFile('hello', code)), 'notBackup');
assert.equal(await reason(openBackupFile('', code)), 'notBackup');
assert.equal(await reason(openBackupFile(JSON.stringify({ ...c, kdf: { ...c.kdf, N: 2 ** 24 } }), code)), 'damaged', 'absurd cost refused');
assert.equal(await reason(openBackupFile(JSON.stringify({ ...c, cipher: 'none' }), code)), 'damaged');
// Someone edits the file on purpose and fixes the fingerprint: the encryption still refuses it.
const edited = { ...c, data: flip(c.data, 40) };
edited.check = _fingerprint(edited);
assert.equal(await reason(openBackupFile(JSON.stringify(edited), code)), 'wrongCode');
const header = { ...c, kdf: { ...c.kdf, N: c.kdf.N * 2 } };
header.check = _fingerprint(header);
assert.equal(await reason(openBackupFile(JSON.stringify(header), code)), 'wrongCode', 'header is bound to the contents');

// --- older cost settings ---
// Backups from the first builds used N = 2^15; they must keep opening.
const older = await sealBackup({ schema: 1, createdAt: '2026-12-12T20:00:00.000Z', app: { version: '1.0.0' }, data }, code, random, { N: 2 ** 15, r: 8, p: 1 });
assert.equal(JSON.parse(older).kdf.N, 2 ** 15);
assert.deepEqual((await openBackupFile(older, code)).data, (await openBackupFile(file, code)).data, 'a 2^15 backup still opens');
assert.equal(JSON.parse(file).kdf.N, 2 ** 14, 'new backups use 2^14');

// --- versions ---
const newerContainer = await sealBackup({ schema: 1, data }, code, random, undefined, BACKUP_VERSION + 1);
assert.equal(await reason(openBackupFile(newerContainer, code)), 'newerVersion');
const newerSchema = await sealBackup({ schema: BACKUP_SCHEMA + 1, createdAt: '', app: { version: '9' }, data }, code, random);
assert.equal(await reason(openBackupFile(newerSchema, code)), 'newerVersion');
const brokenContents = await sealBackup({ schema: 1, data: { entries: 'x' } }, code, random);
assert.equal(await reason(openBackupFile(brokenContents, code)), 'damaged');
// Data from an older app version is upgraded on import, never dropped.
const legacy = plain(createDemoData(DEFAULT_SETTINGS)) as AppData & { settings: { region?: string } };
legacy.highlights = [];
const firstAnswer = legacy.entries[0].answers[0];
firstAnswer.highlight = 'Oude hoogtepunt';
(legacy.settings as { region?: string }).region = 'BE';
delete (legacy.settings as Partial<typeof legacy.settings>).country;
delete (legacy.settings as Partial<typeof legacy.settings>).days;
const oldFile = await sealBackup({ schema: 1, createdAt: '2025-01-01T00:00:00Z', app: { version: '0.9' }, data: legacy }, code, random);
const upgraded = await openBackupFile(oldFile, code);
assert.equal(upgraded.data.settings.country, 'BE');
assert.ok(upgraded.data.settings.days.length > 0);
assert.ok(upgraded.data.highlights.some((h) => h.text === 'Oude hoogtepunt'), 'old highlight moved, not lost');
assert.equal(
  upgraded.data.entries.reduce((n, e) => n + e.answers.length, 0),
  legacy.entries.reduce((n, e) => n + e.answers.length, 0),
  'all answers kept',
);
// Untrusted access values are cleaned; nothing else is accepted.
const odd = await sealBackup({ schema: 1, data, access: { trialStartedAt: 'yesterday', paid: true } }, code, random);
assert.equal((await openBackupFile(odd, code)).access, undefined);

// --- safe replace on the device ---
const g = globalThis as unknown as { __secureStore: Map<string, string> };
const KEY = 'sameday:test-restore:v1';
const copyKey = restoreCopyKey(KEY);
const repo = createLocalRepository(undefined, KEY);
const before = plain(createDemoData(DEFAULT_SETTINGS));
before.family!.name = 'Gezin op dit toestel';
await repo.replaceAll(before);
await replaceDataSafely(repo, opened.data, copyKey);
assert.deepEqual(await repo.load(), opened.data);
assert.equal(await AsyncStorage.getItem(copyKey), null, 'copy removed after success');
assert.ok((await AsyncStorage.getItem(KEY))!.startsWith(ENCRYPTED_PREFIX), 'restored data is encrypted at rest');

// A write that fails halfway: the previous data is put back.
await repo.replaceAll(before);
let writes = 0;
const failing: SameDayRepository = {
  ...repo,
  async replaceAll(d) {
    writes++;
    if (writes === 1) {
      await AsyncStorage.setItem(KEY, 'sdenc1:half-written');
      throw new Error('disk full');
    }
    return repo.replaceAll(d);
  },
};
await assert.rejects(() => replaceDataSafely(failing, opened.data, copyKey));
assert.deepEqual(await repo.load(), before, 'rolled back');
// A write that "succeeds" but reads back differently is also rolled back.
let lies = 0;
const lying: SameDayRepository = {
  ...repo,
  replaceAll: async (d) => repo.replaceAll(lies++ === 0 ? { ...opened.data, entries: [] } : d),
};
await assert.rejects(() => replaceDataSafely(lying, opened.data, copyKey));
assert.deepEqual(await repo.load(), before);

// The app stops during a restore: the next start puts the previous data back.
await AsyncStorage.setItem(copyKey, await createDataCipher().encode(JSON.stringify(before)));
await AsyncStorage.setItem(KEY, 'sdenc1:half-written');
assert.equal(await finishInterruptedRestore(repo, copyKey), 'rolledBack');
assert.deepEqual(await repo.load(), before);
assert.equal(await AsyncStorage.getItem(copyKey), null);
await AsyncStorage.removeItem(`${KEY}:unreadable`);
// …or, when the restore had finished, simply drops the copy.
await AsyncStorage.setItem(copyKey, await createDataCipher().encode(JSON.stringify(before)));
assert.equal(await finishInterruptedRestore(repo, copyKey), 'cleaned');
assert.equal(await finishInterruptedRestore(repo, copyKey), 'none');

// --- recovery code storage: secure store, this device only ---
await clearRecoveryCode();
assert.equal(await getRecoveryCode(), null);
const made = await getOrCreateRecoveryCode();
assert.ok(made.created && isValidRecoveryCode(made.code));
assert.deepEqual(await getOrCreateRecoveryCode(), { code: made.code, created: false }, 'made once');
assert.ok([...g.__secureStore.values()].includes(made.code), 'kept in the secure store');
assert.equal(await AsyncStorage.getItem('sameday:backupcode:v1'), null, 'not in plain storage');
await setRecoveryCode(typed);
assert.equal(await getRecoveryCode(), code, 'a restored code is kept normalised');
await assert.rejects(() => setRecoveryCode('nope'));
await clearRecoveryCode();
assert.equal(await getRecoveryCode(), null);

// --- monthly reminder and the quiet card on Today ---
const at = nextBackupReminder('2026-11-01T09:00:00Z', '2026-10-01', '19:30', new Date(2026, 11, 12, 12));
assert.equal(at.getHours(), 19);
assert.equal(at.getMinutes(), 30);
assert.ok(at > new Date(2026, 11, 12, 12), 'never in the past');
assert.ok(at.getTime() - new Date(2026, 11, 12, 12).getTime() <= 31 * 864e5, 'within a month');
assert.deepEqual(nextBackupReminder(undefined, '2026-12-10', '19:00', new Date(2026, 11, 12)), new Date(2027, 0, 9, 19, 0));
const yearsLate = nextBackupReminder('2020-01-01', '2020-01-01', '19:00', new Date(2026, 11, 12, 12));
assert.ok(yearsLate > new Date(2026, 11, 12, 12) && yearsLate.getTime() - new Date(2026, 11, 12).getTime() <= 31 * 864e5, 'monthly, not daily');

const nudge = plain(data);
nudge.onboarded = true;
delete nudge.settings.lastBackupAt;
delete nudge.settings.backupNudgeAfter;
const firstDate = nudge.entries.map((e) => e.date).sort()[0];
const later = (days: number) => {
  const d = new Date(`${firstDate}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
assert.ok(nudge.entries.length >= 5);
assert.equal(backupNudgeDue(nudge, later(30)), false, 'not too soon');
assert.equal(backupNudgeDue(nudge, later(61)), true);
assert.equal(backupNudgeDue({ ...nudge, settings: { ...nudge.settings, backupNudgeAfter: later(70) } }, later(61)), false, 'later');
assert.equal(backupNudgeDue({ ...nudge, settings: { ...nudge.settings, lastBackupAt: `${later(40)}T10:00:00Z` } }, later(61)), false);
assert.equal(backupNudgeDue({ ...nudge, entries: nudge.entries.slice(0, 2) }, later(200)), false, 'only with memories');

console.log('backup tests passed');
