import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FLASHBACK_QUESTIONS, flashbackKind } from '@/content/questions/flashback';
import { saysNothing, soundsSensitive } from '@/content/questions/flashbackWords';
import { createEmptyData } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import {
  cleanFlashback, FLASHBACK, flashbackFinished, flashbackFor, flashbackLater, flashbackOpened, flashbackRounds, flashbackSwitched,
  nextFlashbackFrom, withoutUsed, withUsed,
} from '@/domain/flashback';
import type { AppData, Entry, FamilyMember, FlashbackState } from '@/domain/types';
import { addDays, daysBetween } from '@/utils/date';

const TODAY = '2027-09-01';
const members: FamilyMember[] = [
  { id: 'mum', firstName: 'Anna', ageGroup: 'adult', avatar: 'cat', role: 'parent' },
  { id: 'dad', firstName: 'Tom', ageGroup: 'adult', avatar: 'dog', role: 'parent' },
  { id: 'kid', firstName: 'Bo', ageGroup: 'child', birthDate: addDays(TODAY, -9 * 366), avatar: 'fox', role: 'child' },
];
/** `n` evenings, one a day, the newest `newest` days ago. */
function family(n: number, newest = 190, over: Partial<AppData> = {}): AppData {
  const entries: Entry[] = Array.from({ length: n }, (_, i) => ({
    id: `e${i}`,
    date: addDays(TODAY, -newest - i),
    questionId: FLASHBACK_QUESTIONS[(i * 7) % FLASHBACK_QUESTIONS.length],
    locale: 'en' as const,
    speakingOrder: members.map((m) => m.id),
    answers: members.map((m) => ({ memberId: m.id, answer: `pancakes ${m.id}${i}` })),
  }));
  const empty = createEmptyData('en', 'NL');
  return { ...empty, onboarded: true, family: { id: 'f', name: 'x', createdAt: '2026-01-01', members }, entries, ...over };
}
const withState = (d: AppData, flashback: FlashbackState): AppData => ({ ...d, settings: { ...d.settings, flashback } });
const edit = (d: AppData, i: number, patch: Partial<Entry>): AppData => ({ ...d, entries: d.entries.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
const ids = (d: AppData, tonight?: string) => flashbackRounds(d, TODAY, tonight).map((r) => r.entryId);

test('no Flashback before half a year, or with too few evenings', () => {
  assert.equal(flashbackFor(family(60, 0), addDays(TODAY, 100)), null);
  assert.equal(flashbackFor(family(FLASHBACK.minEvenings - 1), TODAY), null);
  assert.ok(flashbackFor(family(FLASHBACK.minEvenings), TODAY));
  for (const r of flashbackFor(family(200, 0), TODAY)!) assert.ok(daysBetween(r.date, TODAY) >= 182);
});

test('prefers answers of six to twelve months ago', () => {
  const data = family(400, 190);
  for (const r of flashbackFor(data, TODAY)!) assert.ok(daysBetween(r.date, TODAY) <= FLASHBACK.preferredMaxAge);
});

test('rounds are fair, varied, spread over the family, and the same all day', () => {
  const data = family(120);
  const rounds = flashbackFor(data, TODAY)!;
  assert.deepEqual(rounds, flashbackFor(data, TODAY));
  assert.equal(new Set(rounds.map((r) => r.questionId)).size, rounds.length);
  const five = rounds.slice(0, FLASHBACK.rounds);
  assert.deepEqual(new Set(five.map((r) => r.kind)), new Set(['who', 'what', 'still']));
  assert.equal(new Set(five.map((r) => r.quote.memberId)).size, 3);
  for (const r of rounds) {
    if (r.kind === 'who') assert.ok(r.options.includes(r.quote.memberId) && r.options.length === 3);
    if (r.kind === 'what') {
      assert.equal(r.options.filter((o) => o.text === r.quote.text).length, 1);
      assert.notEqual(flashbackKind(r.questionId), 'fantasy');
    }
  }
});

test('with a young child there are no written choices', () => {
  const data = family(120);
  const kid = { ...members[2], birthDate: addDays(TODAY, -4 * 366) };
  const rounds = flashbackRounds({ ...data, family: { ...data.family!, members: [members[0], members[1], kid] } }, TODAY);
  assert.ok(rounds.length && rounds.every((r) => r.kind !== 'what'));
});

test('sad evenings, thumbs down, visitors and people who left stay out', () => {
  const base = family(8);
  assert.equal(ids(base).length, 8);
  const answer = (text: string) => ({ answers: [{ memberId: 'mum', answer: text }, ...base.entries[0].answers.slice(1)] });
  assert.ok(!ids(edit(base, 0, answer("Grandma's soup, but she died"))).includes('e0'));
  assert.ok(!ids(edit(base, 0, { feedback: 'down' })).includes('e0'));
  assert.ok(!ids(base, base.entries[0].questionId).includes('e0'), 'tonight’s question keeps its secret');
  const guest = edit(base, 0, { guests: [{ id: 'g', name: 'Eva' }], answers: [...base.entries[0].answers, { memberId: 'g', answer: 'waffles' }] });
  for (const r of flashbackRounds(guest, TODAY)) if (r.kind !== 'still') assert.ok(!JSON.stringify(r.options).includes('"g"'));
  // Someone archived: never quoted, never mentioned.
  const gone: AppData = { ...base, family: { ...base.family!, members: [members[0], { ...members[1], archived: true }, members[2]] } };
  assert.ok(!JSON.stringify(flashbackRounds(gone, TODAY)).includes('dad'));
  assert.ok(!ids(edit(gone, 0, answer('Baking with Tom'))).includes('e0'));
});

test('an answer that gives itself away is not used for guessing', () => {
  let data = family(8);
  // Everyone the same, or a name in the answer.
  data = edit(data, 0, { answers: members.map((m) => ({ memberId: m.id, answer: 'Pizza!' })) });
  data = edit(data, 1, { answers: members.map((m) => ({ memberId: m.id, answer: `The one from ${m.firstName}` })) });
  for (const r of flashbackRounds(data, TODAY)) if (['e0', 'e1'].includes(r.entryId)) assert.equal(r.kind, 'still');
});

test('sensitive words in all languages, without tripping over ordinary answers', () => {
  const sad = { nl: 'Opa, maar die is overleden', en: 'When grandpa was in hospital', de: 'Oma ist gestorben', fr: 'Papi est décédé', es: 'El abuelo murió', it: 'Il nonno è morto', pt: 'O avô faleceu', tr: 'Dedem vefat etti' } as const;
  for (const [l, text] of Object.entries(sad)) assert.ok(soundsSensitive(text, [l as 'nl']), l);
  const fine = { nl: 'Pannenkoeken die papa bakt, tot ik vol zit', en: 'The dice game and diet cola', de: 'Die Pfannkuchen von Mama', fr: 'Les crêpes au chocolat', es: 'Tortitas con chocolate', it: 'La pizza di papà', pt: 'Panquecas com mel', tr: 'Çikolatalı krep' } as const;
  for (const [l, text] of Object.entries(fine)) assert.ok(!soundsSensitive(text, [l as 'nl']), l);
  assert.ok(saysNothing('Weet ik niet…', ['nl']) && saysNothing("I don't know!", ['en']) && saysNothing('Weiß nicht', ['de']));
  assert.ok(!saysNothing('Een draak', ['nl']));
});

test('used once: no repeats over two years, and at most about three times a year', () => {
  let data = family(700, 0);
  // Every question at most once, so all of these can be used.
  data = { ...data, entries: data.entries.slice(0, FLASHBACK_QUESTIONS.length).map((e, i) => ({ ...e, date: addDays(TODAY, i * 3 - 300) })) };
  const seen = new Set<string>();
  const days: string[] = [];
  for (let d = 0; d < 730; d++) {
    const today = addDays(TODAY, d);
    const rounds = flashbackFor(data, today);
    if (!rounds) continue;
    const five = rounds.slice(0, FLASHBACK.rounds);
    for (const r of five) {
      assert.ok(!seen.has(r.entryId));
      seen.add(r.entryId);
    }
    data = withState(data, flashbackFinished(withUsed(flashbackOpened(data.settings.flashback, rounds), five.map((r) => r.entryId)), today));
    days.push(today);
  }
  assert.ok(days.length >= 4 && days.length <= 7, String(days.length));
  for (let i = 1; i < days.length; i++) assert.ok(daysBetween(days[i - 1], days[i]) >= FLASHBACK.interval);
});

test('an opened Flashback stays the same; leaving something out never makes it disappear', () => {
  const data = family(60);
  const rounds = flashbackFor(data, TODAY)!;
  let s = withUsed(flashbackOpened(undefined, rounds), rounds.slice(0, 4).map((r) => r.entryId));
  const again = flashbackFor(withState(data, s), TODAY)!;
  assert.deepEqual(new Set(again.map((r) => r.entryId)), new Set(rounds.slice(4).map((r) => r.entryId)));
  s = withoutUsed(s, rounds[0].entryId);
  assert.ok(flashbackFor(withState(data, s), TODAY)!.some((r) => r.entryId === rounds[0].entryId));
});

test('later, off and on again', () => {
  const data = family(60);
  const later = withState(data, flashbackLater(undefined, TODAY));
  assert.equal(flashbackFor(later, TODAY), null);
  assert.ok(flashbackFor(later, addDays(TODAY, FLASHBACK.later)));
  const off = flashbackSwitched({ count: 1 }, false);
  assert.equal(flashbackFor(withState(data, off), TODAY), null);
  assert.deepEqual(flashbackSwitched(off, true), { count: 1 });
  assert.equal(nextFlashbackFrom(data), null);
});

test('stored state survives an update, broken values do not, and answers never change', () => {
  const state: FlashbackState = { off: true, used: ['e1'], ready: ['e2'], lastOn: '2027-01-02', count: 2, laterUntil: '2027-02-02' };
  const data = withState(family(5), state);
  const { data: next } = migrateData(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(next.settings.flashback, state);
  assert.deepEqual(next.entries, data.entries);
  assert.equal(cleanFlashback({ used: 'x', lastOn: 'soon', count: -1 }), undefined);
  assert.ok(!('flashback' in migrateData(family(1)).data.settings));
});

test('fast enough for ten years of evenings', () => {
  const data = family(3650);
  const start = performance.now();
  flashbackFor(data, TODAY);
  assert.ok(performance.now() - start < 1000);
  console.log(`# ${Math.round(performance.now() - start)} ms`);
});
