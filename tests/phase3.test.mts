import assert from 'node:assert/strict';
import { isSpecialDayOn, nextSpecialDate, specialDaysOn } from '@/domain/questionEngine';
import { ageCheckDue } from '@/domain/family';
import { exportJson, exportText, EXPORT_FORMAT } from '@/domain/exportData';
import { compareData, migrateLocalToCloud, prepareForCloud } from '@/services/cloudMigration';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import type { AppData, SpecialDay } from '@/domain/types';

// --- Special days -----------------------------------------------------------
const birthday: SpecialDay = { id: 's1', kind: 'birthday', title: '', date: '03-07', memberId: 'm1' };
const vacation: SpecialDay = { id: 's2', kind: 'vacation', title: 'Zomer', date: '2026-07-20', until: '2026-07-26' };
const anniversary: SpecialDay = { id: 's3', kind: 'anniversary', title: 'Trouwdag', date: '06-15' };
assert.equal(isSpecialDayOn(birthday, '2027-03-07'), true, 'birthday every year (MM-DD only)');
assert.equal(isSpecialDayOn(birthday, '2027-03-08'), false);
assert.equal(isSpecialDayOn(vacation, '2026-07-23'), true, 'vacation counts every day of the range');
assert.equal(isSpecialDayOn(vacation, '2026-07-27'), false);
assert.equal(nextSpecialDate(birthday, '2026-12-09'), '2027-03-07');
assert.equal(nextSpecialDate(anniversary, '2026-06-15'), '2026-06-15', 'today counts as next');
assert.equal(nextSpecialDate(vacation, '2026-08-01'), null, 'past vacation has no next date');
const fam = { id: 'f', name: 'F', createdAt: '2025-01-01', members: [{ id: 'm1', firstName: 'A', birthDate: '2015-01-01', avatar: 'sun', role: 'child' as const }] };
assert.equal(specialDaysOn('2027-03-07', [birthday, vacation], fam).length, 1);
const archivedFam = { ...fam, members: [{ ...fam.members[0], archived: true }] };
assert.equal(specialDaysOn('2027-03-07', [birthday], archivedFam).length, 0, 'no birthday question for archived member');
// 29 February birthdays fall back gracefully in non-leap years (no crash).
assert.doesNotThrow(() => nextSpecialDate({ ...birthday, date: '02-29' }, '2026-03-01'));

// --- Yearly age check -------------------------------------------------------
assert.equal(ageCheckDue(fam, undefined, '2025-12-31'), false);
assert.equal(ageCheckDue(fam, undefined, '2026-01-01'), true, 'a year after the family started');
assert.equal(ageCheckDue(fam, '2026-05-01', '2026-12-09'), false, 'postponed a year after "that\'s right"');
assert.equal(ageCheckDue(fam, '2025-05-01', '2026-05-01'), true);
assert.equal(ageCheckDue(null, undefined, '2030-01-01'), false);

// --- Export -----------------------------------------------------------------
const demo: AppData = createDemoData(DEFAULT_SETTINGS);
const json = JSON.parse(exportJson(demo, '2026-12-09T00:00:00Z'));
assert.equal(json.format, EXPORT_FORMAT);
assert.equal(json.version, 1);
assert.deepEqual(json.entries, JSON.parse(JSON.stringify(demo.entries)), 'JSON export is complete');
assert.deepEqual(json.highlights, JSON.parse(JSON.stringify(demo.highlights)));
const text = exportText(demo, 'nl', { title: 'T', highlights: 'H', age: (a) => `${a} jr`, formatDate: (d) => d });
const someAnswer = demo.entries.flatMap((e) => e.answers).find((a) => a.answer)!.answer!;
assert.ok(text.includes(someAnswer), 'text export contains the answers verbatim');
assert.ok(text.indexOf(demo.entries.map((e) => e.date).sort()[0]) < text.indexOf(demo.entries.map((e) => e.date).sort().at(-1)!), 'oldest first');

// --- Local → cloud migration --------------------------------------------------
let n = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
const { data: prepared, idMap } = prepareForCloud(demo, uuid);
const memberIds = new Set(prepared.family!.members.map((m) => m.id));
assert.ok([...memberIds].every((id) => /^[0-9a-f-]{36}$/.test(id)), 'all member ids become UUIDs');
assert.ok(prepared.entries.every((e) => e.answers.every((a) => memberIds.has(a.memberId))), 'answers keep their person');
assert.ok(prepared.highlights.every((h) => memberIds.has(h.memberId)));
assert.ok(prepared.entries.every((e) => e.speakingOrder.every((id) => memberIds.has(id))));
assert.equal(idMap['m-sanne'], prepared.family!.members.find((m) => m.firstName === 'Sanne')!.id);
assert.equal(demo.family!.members[0].id, 'm-sanne', 'local data is never changed');
const again = prepareForCloud(prepared, uuid);
assert.equal(Object.keys(again.idMap).length, 0, 'UUIDs are kept as they are');

// Fake cloud: empty → upload → read back.
const fakeCloud = (initial: AppData | null, mangle?: (d: AppData) => AppData) => {
  let stored = initial;
  return {
    load: async () => (stored ? structuredClone(stored) : null),
    replaceAll: async (d: AppData) => {
      stored = mangle ? mangle(structuredClone(d)) : structuredClone(d);
    },
  };
};
const localBefore = JSON.stringify(demo);
const ok = await migrateLocalToCloud(demo, fakeCloud(null), uuid);
assert.equal(ok.status, 'done');
assert.equal(JSON.stringify(demo), localBefore, 'migration never changes local data');
const busy = await migrateLocalToCloud(demo, fakeCloud(demo), uuid);
assert.equal(busy.status, 'cloudNotEmpty', 'never overwrites an existing cloud family');
const lossy = await migrateLocalToCloud(demo, fakeCloud(null, (d) => ({ ...d, entries: d.entries.slice(1) })), uuid);
assert.equal(lossy.status, 'failed', 'a missing evening is detected');
const changed = await migrateLocalToCloud(
  demo,
  fakeCloud(null, (d) => ({ ...d, entries: d.entries.map((e, i) => (i ? e : { ...e, answers: e.answers.map((a) => ({ ...a, answer: a.answer && 'x' })) })) })),
  uuid,
);
assert.equal(changed.status, 'failed', 'a changed answer is detected');
assert.ok(compareData(prepared, prepared).ok);
const failing = await migrateLocalToCloud(demo, { load: async () => null, replaceAll: async () => { throw new Error('offline'); } }, uuid);
assert.deepEqual([failing.status, failing.status === 'failed' && failing.step], ['failed', 'upload']);
assert.equal((await migrateLocalToCloud({ ...demo, family: null }, fakeCloud(null), uuid)).status, 'nothingToMove');

console.log('phase3 tests passed');
