import assert from 'node:assert/strict';
import { buildMemoryDays, EMPTY_FILTER, filterMemoryDays, memoryPeriods, normalise } from '@/domain/memories';
import { reviewYears, yearReview } from '@/domain/yearReview';
import { revealSubtitle } from '@/domain/reveal';
import { createTranslator } from '@/i18n';
import { QUESTION_CATALOG } from '@/content/questions';
import type { AppData, Entry, Highlight } from '@/domain/types';
import { DEFAULT_SETTINGS } from '@/data/demoFamily';
import { addDays } from '@/utils/date';

const members = [
  { id: 'a', firstName: 'Anouk', birthDate: '1985-07-01', avatar: 'sun', role: 'parent' as const },
  { id: 'b', firstName: 'Bram', birthDate: '2016-07-01', avatar: 'star', role: 'child' as const },
];
const entries: Entry[] = [
  { id: 'e1', date: '2025-03-04', questionId: 'q-grow-up', locale: 'nl', speakingOrder: ['a', 'b'], answers: [
    { memberId: 'a', ageAtAnswer: 39, answer: 'Bakker worden' },
    { memberId: 'b', ageAtAnswer: 8, answer: 'Astronaut, met een raket', favorite: true } ] },
  { id: 'e2', date: '2026-03-05', questionId: 'q-grow-up', locale: 'nl', speakingOrder: ['a', 'b'], answers: [
    { memberId: 'a', ageAtAnswer: 40, answer: 'Nog steeds bakker' },
    { memberId: 'b', ageAtAnswer: 9, answer: 'Dierenarts' } ] },
  { id: 'e3', date: '2026-04-10', questionId: 'q-brave', locale: 'nl', speakingOrder: ['a', 'b'], answers: [
    { memberId: 'a', ageAtAnswer: 40 },
    { memberId: 'b', ageAtAnswer: 9, answer: 'Op de crème-taart springen' } ] },
];
const highlights: Highlight[] = [
  { date: '2026-04-10', memberId: 'a', text: 'Zon op het terras', favorite: true },
  { date: '2026-05-01', memberId: 'b', text: 'Voetbal gewonnen' },
];

// ---- memories index + filters
const days = buildMemoryDays(entries, highlights, members, 'nl');
assert.deepEqual(days.map((d) => d.date), ['2026-05-01', '2026-04-10', '2026-03-05', '2025-03-04']);
const f = (patch: any) => filterMemoryDays(days, { ...EMPTY_FILTER, ...patch });
assert.equal(f({}).length, 4);
// search without accents, in answers
assert.deepEqual(f({ query: 'creme' }).map((d) => d.date), ['2026-04-10']);
assert.equal(f({ query: 'creme' })[0].shownHighlights!.length, 0, 'only matching items');
// multiple words, all must match
assert.equal(f({ query: 'nog bakker' }).length, 1);
// member name
assert.deepEqual(f({ query: 'bram' }).map((d) => d.date).sort(), ['2025-03-04', '2026-03-05', '2026-04-10', '2026-05-01']);
// question text shows the whole evening
const qText = normalise('later');
assert.ok(f({ query: qText }).length >= 2);
// member filter
assert.deepEqual(f({ memberId: 'a' }).map((d) => d.date), ['2026-04-10', '2026-03-05', '2025-03-04']);
// kinds
assert.deepEqual(f({ kind: 'highlights' }).map((d) => d.date), ['2026-05-01', '2026-04-10']);
assert.ok(f({ kind: 'answers' }).every((d) => d.shownHighlights!.length === 0));
// favourites
assert.deepEqual(f({ favorites: true }).map((d) => d.date), ['2026-04-10', '2025-03-04']);
// category and period
const cat = days.find((d) => d.date === '2025-03-04')!.category;
assert.ok(f({ category: cat }).every((d) => d.category === cat && d.shownHighlights!.length === 0));
assert.deepEqual(f({ year: '2025' }).map((d) => d.date), ['2025-03-04']);
assert.deepEqual(f({ year: '2026', month: '04' }).map((d) => d.date), ['2026-04-10']);
assert.deepEqual(memoryPeriods(days), [{ year: '2026', months: ['03', '04', '05'] }, { year: '2025', months: ['03'] }]);
// skipped turns (no text) are never shown
assert.ok(f({ memberId: 'a', query: 'brave' }).every((d) => d.shownAnswers!.every((a) => a.answer)));

// ---- year review
const data: AppData = {
  onboarded: true,
  family: { id: 'f', name: 'Fam', createdAt: '2025-03-01T10:00:00Z', members },
  settings: DEFAULT_SETTINGS, entries, highlights, specialDays: [], questionOverrides: {},
};
assert.deepEqual(reviewYears(data, '2026-06-01'), ['2026', '2025']);
const r26 = yearReview(data, '2026', '2026-06-01');
assert.equal(r26.version, 1);
assert.equal(r26.partial, false);
assert.equal(r26.stats.moments, 3);
assert.equal(r26.stats.answers, 3);
assert.equal(r26.stats.highlights, 2);
assert.equal(r26.favorites.length, 1);
assert.equal(r26.favorites[0].kind, 'highlight');
assert.equal(r26.changes.length, 2, 'both members answered q-grow-up before');
const bram = r26.changes.find((c) => c.memberId === 'b')!;
assert.deepEqual([bram.then.text, bram.now.text, bram.then.age, bram.now.age], ['Astronaut, met een raket', 'Dierenarts', 8, 9]);
assert.ok(r26.milestones.some((m) => m.id === 'firstReturn'));
assert.equal(r26.members.length, 2);
assert.equal(r26.to, '2026-06-01');
const r25 = yearReview(data, '2025', '2026-06-01');
assert.equal(r25.partial, true, 'started in March 2025');
assert.equal(r25.changes.length, 0);
assert.equal(r25.members.find((m) => m.memberId === 'b')!.quote!.text, 'Astronaut, met een raket', 'favourite first');
assert.ok(r25.milestones.some((m) => m.id === 'firstMoment'));
assert.deepEqual(JSON.parse(JSON.stringify(r26)), r26, 'serialisable (album-ready)');

// ---- reveal subtitles
const t = createTranslator('nl');
assert.equal(revealSubtitle(t, '2025-03-04', '2026-03-05'), 'Dezelfde vraag, een jaar vol nieuwe herinneringen.');
assert.equal(revealSubtitle(t, '2024-03-04', '2026-03-05'), 'Dezelfde vraag, 2 jaar vol nieuwe herinneringen.');
assert.equal(revealSubtitle(t, '2025-09-01', '2026-03-05'), 'Dezelfde vraag, een halfjaar vol nieuwe herinneringen.');
assert.equal(revealSubtitle(t, '2026-01-04', '2026-03-05'), 'Dezelfde vraag, 2 maanden vol nieuwe herinneringen.');
for (const l of ['en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const) {
  const s = revealSubtitle(createTranslator(l), '2025-03-04', '2026-03-05');
  assert.ok(!/[{}#]/.test(s), `${l}: ${s}`);
}

// ---- thousands of answers stay fast
const many: Entry[] = [];
const hs: Highlight[] = [];
let date = '2016-01-01';
for (let i = 0; i < 3650; i++) {
  date = addDays(date, 1);
  const q = QUESTION_CATALOG[i % QUESTION_CATALOG.length].id;
  many.push({ id: `m${i}`, date, questionId: q, locale: 'nl', speakingOrder: ['a', 'b'], answers: [
    { memberId: 'a', ageAtAnswer: 30, answer: `Antwoord nummer ${i} over de zee`, favorite: i % 50 === 0 },
    { memberId: 'b', ageAtAnswer: 5, answer: `Iets anders ${i}` } ] });
  if (i % 3 === 0) hs.push({ date, memberId: 'b', text: `Mooi moment ${i}` });
}
let t0 = performance.now();
const bigDays = buildMemoryDays(many, hs, members, 'nl');
const tBuild = performance.now() - t0;
t0 = performance.now();
const hits = filterMemoryDays(bigDays, { ...EMPTY_FILTER, query: 'zee 1234' });
const tFilter = performance.now() - t0;
assert.equal(hits.length, 1);
t0 = performance.now();
const bigReview = yearReview({ ...data, entries: many, highlights: hs }, '2020', '2026-01-01');
const tYear = performance.now() - t0;
assert.ok(bigReview.stats.answers > 700);
console.log(`7300 answers: index ${tBuild.toFixed(0)} ms, search ${tFilter.toFixed(1)} ms, year review ${tYear.toFixed(0)} ms`);
assert.ok(tFilter < 50, 'search stays fast');
console.log('p2 tests OK');
