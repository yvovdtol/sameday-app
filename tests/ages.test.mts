import assert from 'node:assert/strict';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import { ageLabel, answerStamp, childAge, groupForAge, memberGroup, normalizeMember, questionAge } from '@/domain/age';
import { youngestAge } from '@/domain/questionEngine';
import { QUESTION_CATALOG } from '@/content/questions';
import type { AppData, FamilyMember } from '@/domain/types';
import { birthDateFromAge, todayISO } from '@/utils/date';

const today = todayISO();
const kid = (age: number, extra: Partial<FamilyMember> = {}): FamilyMember => ({
  id: `k${age}`, firstName: 'K', birthDate: birthDateFromAge(age), avatar: 'initial', role: 'child', ...extra,
});

// Categories.
assert.equal(groupForAge(12), 'child');
assert.equal(groupForAge(13), 'teen');
assert.equal(groupForAge(17), 'teen');
assert.equal(groupForAge(18), 'adult');

// Question quality is unchanged: no question or follow-up needs an age above 12,
// so a category is enough for teens and adults.
assert.ok(QUESTION_CATALOG.every((q) => q.minAge <= 12 && (q.followUps ?? []).every((a) => a <= 12)));
assert.equal(questionAge(kid(5)), 5);
assert.ok(questionAge({ role: 'child', ageGroup: 'teen' }) >= 13);
assert.ok(questionAge({ role: 'parent', ageGroup: 'adult' }) >= 18);

// Members: adults and teens keep only the category; a child who turns 13 becomes a teen.
const old = [kid(40, { role: 'parent', id: 'p' }), kid(15, { id: 't' }), kid(7, { id: 'c' }), kid(12, { id: 'c12' })];
const norm = old.map((m) => normalizeMember(m, today));
assert.deepEqual(norm.map((m) => m.ageGroup), ['adult', 'teen', 'child', 'child']);
assert.equal(norm[0].birthDate, undefined, 'no date kept for adults');
assert.equal(norm[1].birthDate, undefined, 'no date kept for teens');
assert.equal(childAge(norm[2]), 7);
const nextYear = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
assert.equal(memberGroup(norm[3], nextYear), 'teen', 'turns 13: teen');
assert.equal(normalizeMember(norm[3], nextYear).birthDate, undefined);

// What is stored with a new answer.
assert.deepEqual(answerStamp(norm[2], today), { ageAtAnswer: 7 });
assert.deepEqual(answerStamp(norm[1], today), { groupAtAnswer: 'teen' });
assert.deepEqual(answerStamp(norm[0], today), { groupAtAnswer: 'adult' });

// Labels: years for children, "tiener" for teens, nothing for adults.
const t = (k: string, p?: Record<string, string | number>) => (k === 'common.teen' ? 'tiener' : `${p?.age} jr`);
assert.equal(ageLabel(t, 7), '7 jr');
assert.equal(ageLabel(t, undefined, 'teen'), 'tiener');
assert.equal(ageLabel(t, undefined, 'adult'), '');

// Migration of existing data: every memory stays, ages become categories.
const legacy = JSON.parse(JSON.stringify(createDemoData(DEFAULT_SETTINGS))) as AppData;
legacy.family!.members = old;
legacy.entries = [
  { id: 'e1', date: '2025-01-01', questionId: QUESTION_CATALOG[0].id, speakingOrder: ['p', 't', 'c'], answers: [
    { memberId: 'p', ageAtAnswer: 39, answer: 'A' }, { memberId: 't', ageAtAnswer: 14, answer: 'B', favorite: true }, { memberId: 'c', ageAtAnswer: 6, answer: 'C' } ] },
];
legacy.highlights = [{ date: '2025-01-01', memberId: 'p', text: 'H', ageAtHighlight: 39 }];
const { data, changed } = migrateData(legacy);
assert.ok(changed);
assert.deepEqual(data.entries[0].answers.map((a) => a.answer), ['A', 'B', 'C'], 'answers unchanged');
assert.deepEqual(data.entries[0].answers.map((a) => [a.ageAtAnswer, a.groupAtAnswer]), [[undefined, 'adult'], [undefined, 'teen'], [6, undefined]]);
assert.equal(data.entries[0].answers[1].favorite, true, 'hearts kept');
assert.deepEqual(data.highlights[0], { date: '2025-01-01', memberId: 'p', text: 'H', groupAtHighlight: 'adult' });
assert.ok(!data.family!.members.some((m) => m.ageGroup !== 'child' && m.birthDate));
// Idempotent: a second run changes nothing.
assert.equal(migrateData(data).changed, false);
assert.equal(youngestAge(data.family), 7);

// The example family follows the same rules.
const demo = createDemoData(DEFAULT_SETTINGS);
assert.ok(demo.family!.members.every((m) => (m.ageGroup === 'child') === !!m.birthDate));
assert.ok(demo.entries.every((e) => e.answers.every((a) => a.ageAtAnswer === undefined || a.ageAtAnswer <= 12)));
assert.equal(migrateData(demo).changed, false, 'demo data is already current');

console.log('age tests passed');
