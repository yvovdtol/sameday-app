import assert from 'node:assert/strict';
import { migrateData } from '@/data/migrate';
import { followUpsFor } from '@/domain/questionEngine';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';

const legacy: any = {
  onboarded: true,
  family: { id: 'f', name: 'X', createdAt: '2024-01-01', members: [
    { id: 'a', firstName: 'A', birthDate: '1985-01-01', avatar: 'sun', role: 'parent' },
    { id: 'b', firstName: 'B', birthDate: '2020-01-01', avatar: 'star', role: 'child' } ] },
  settings: { ...DEFAULT_SETTINGS, region: 'BE' },
  entries: [
    { id: 'e1', date: '2025-05-01', questionId: 'q-brave', locale: 'nl', speakingOrder: ['a','b'], answers: [
      { memberId: 'a', ageAtAnswer: 40, highlight: ' Zon ', answer: 'Toen ik sprong' },
      { memberId: 'b', ageAtAnswer: 5, highlight: '   ', answer: 'Glijbaan' } ] },
    { id: 'e2', date: '2025-05-02', questionId: 'q-weather', speakingOrder: ['a'], answers: [
      { memberId: 'a', ageAtAnswer: 40, highlight: 'Oud' } ] },
  ],
  highlights: [{ date: '2025-05-02', memberId: 'a', text: 'Nieuw' }],
};
const { data, changed } = migrateData(JSON.parse(JSON.stringify(legacy)));
assert.ok(changed);
assert.deepEqual(data.entries[0].answers.map((a) => a.answer), ['Toen ik sprong', 'Glijbaan']);
assert.ok(data.entries.every((e) => e.answers.every((a) => !('highlight' in a))));
assert.equal(data.highlights.length, 2);
assert.deepEqual(data.highlights.find((h) => h.date === '2025-05-01'), { date: '2025-05-01', memberId: 'a', text: 'Zon', groupAtHighlight: 'adult', locale: 'nl' }, 'adult age becomes the category');
assert.equal(data.highlights.find((h) => h.date === '2025-05-02')!.text, 'Nieuw', 'existing highlight kept');
const again = migrateData(JSON.parse(JSON.stringify(data)));
assert.equal(again.changed, false, 'idempotent');
// v1 data without highlights field at all
const v1 = { ...legacy }; delete v1.highlights;
assert.equal(migrateData(JSON.parse(JSON.stringify(v1))).data.highlights.length, 2);

const demo = createDemoData({ ...DEFAULT_SETTINGS, locale: 'nl' });
assert.ok(demo.highlights.length >= 10);
assert.ok(demo.entries.every((e) => e.answers.every((a) => a.highlight === undefined)));
assert.equal(migrateData(JSON.parse(JSON.stringify(demo))).changed, false);

assert.deepEqual(followUpsFor('q-brave', 'nl', 4), ['Hoe voelde je lijf zich toen?']);
assert.equal(followUpsFor('q-brave', 'nl', 40).length, 3);
assert.equal(followUpsFor('q-brave', 'tr', 4, false).length, 3);
assert.equal(followUpsFor('q-worry', 'en', 40).length, 2);
assert.deepEqual(followUpsFor('nope', 'en', 40), []);
assert.equal(followUpsFor('q-time-travel', 'de', 6).length, 0);
console.log('highlights/follow-ups tests OK', data.highlights);
