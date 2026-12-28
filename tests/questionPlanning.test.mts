import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { FIRST_QUESTIONS, QUESTION_TIMES, SIMILAR_QUESTIONS, SIMILAR_REST_DAYS, similarGroups } from '@/content/questions/planning';
import { createEmptyData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import { alternativeQuestion, fitsDate, questionForDay } from '@/domain/questionEngine';
import type { Entry, Family, Settings } from '@/domain/types';
import { addDays, daysBetween } from '@/utils/date';

const START = '2026-12-28';
const family = (childAge: number): Family => ({
  id: 'f', name: 'x', createdAt: START, members: [
    { id: 'a', firstName: 'A', ageGroup: 'adult', avatar: 'cat', role: 'parent' },
    { id: 'b', firstName: 'B', ageGroup: 'child', birthDate: addDays(START, -Math.round((childAge + 0.05) * 365.25)), avatar: 'initial', role: 'child' },
  ],
});
const simulate = (childAge: number, days: number, settings: Settings) => {
  const entries: Entry[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(START, i);
    const { question } = questionForDay(date, family(childAge), settings, entries);
    entries.push({ id: date, date, questionId: question.id, speakingOrder: ['a', 'b'], answers: [] });
  }
  return entries;
};
const regular = (e: Entry) => !QUESTIONS_BY_ID[e.questionId].holiday;

test('every planned id exists as a regular question', () => {
  for (const id of [...FIRST_QUESTIONS, ...SIMILAR_QUESTIONS.flat(), ...Object.keys(QUESTION_TIMES)]) {
    assert.ok(QUESTIONS_BY_ID[id] && !QUESTIONS_BY_ID[id].holiday, id);
  }
});

test('a family with a toddler gets no repeats before the chosen period', () => {
  for (const age of [1, 3, 4]) {
    const last = new Map<string, string>();
    for (const e of simulate(age, 500, { ...DEFAULT_SETTINGS, resurfaceAfter: 'year' }).filter(regular)) {
      const before = last.get(e.questionId);
      if (before) assert.ok(daysBetween(before, e.date) >= 365, `age ${age}: ${e.questionId} after ${daysBetween(before, e.date)} days`);
      last.set(e.questionId, e.date);
    }
  }
});

test('questions stay close to the age of a toddler', () => {
  const child = 3;
  for (const e of simulate(child, 365, DEFAULT_SETTINGS).filter(regular)) {
    assert.ok(QUESTIONS_BY_ID[e.questionId].minAge <= child + 3, e.questionId);
  }
});

test('look-alike questions stay weeks apart', () => {
  const seen: Entry[] = [];
  for (const e of simulate(6, 150, DEFAULT_SETTINGS)) {
    const groups = similarGroups(e.questionId);
    const close = seen.find(
      (s) => daysBetween(s.date, e.date) < SIMILAR_REST_DAYS && similarGroups(s.questionId).some((g) => groups.includes(g)),
    );
    assert.equal(close, undefined, `${e.questionId} after ${close?.questionId}`);
    seen.push(e);
  }
});

test('"this year" and "this morning" only when they make sense', () => {
  const on = (id: string, date: string) => fitsDate(QUESTIONS_BY_ID[id], date);
  assert.ok(!on('q-learn-skill', '2026-12-30') && on('q-learn-skill', '2027-01-04'));
  assert.ok(on('q-gr-glad-met', '2026-12-30') && !on('q-gr-glad-met', '2027-01-04'));
  assert.ok(!on('q-fe-walking-in', '2027-01-03') && on('q-fe-walking-in', '2027-01-04')); // Sunday, Monday
  assert.ok(simulate(8, 400, DEFAULT_SETTINGS).filter(regular).every((e) => on(e.questionId, e.date)));
});

test('the first evening starts with a sure question, also after "another question"', () => {
  for (let i = 0; i < 28; i++) {
    const date = addDays('2027-01-06', i);
    const first = questionForDay(date, family(3), DEFAULT_SETTINGS, []).question.id;
    assert.ok(FIRST_QUESTIONS.includes(first), first);
    const other = alternativeQuestion(date, family(3), DEFAULT_SETTINGS, [], [first])!.id;
    assert.ok(FIRST_QUESTIONS.includes(other) && other !== first, other);
  }
  // Without those categories there is still a question.
  assert.equal(questionForDay('2027-01-06', family(6), { ...DEFAULT_SETTINGS, categories: ['statements'] }, []).question.category, 'statements');
});

test('new families may look back from half a year; existing choices stay', () => {
  const fresh = createEmptyData('en', 'INT');
  assert.equal(fresh.settings.resurfaceAfter, 'halfYear');
  const existing = { ...fresh, onboarded: true, settings: { ...fresh.settings, resurfaceAfter: 'year' as const } };
  assert.equal(migrateData(existing).data.settings.resurfaceAfter, 'year');
});
