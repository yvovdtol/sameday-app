import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { FLASHBACK_QUESTIONS, flashbackKind } from '@/content/questions/flashback';
import { DEFAULT_SETTINGS } from '@/data/demoFamily';
import { questionForDay } from '@/domain/questionEngine';
import type { Entry, Family } from '@/domain/types';
import { addDays } from '@/utils/date';

test('Family Flashback only uses existing, everyday questions, each once', () => {
  assert.equal(new Set(FLASHBACK_QUESTIONS).size, FLASHBACK_QUESTIONS.length);
  for (const id of FLASHBACK_QUESTIONS) {
    const q = QUESTIONS_BY_ID[id];
    assert.ok(q, id);
    assert.ok(!q.holiday, id);
    assert.ok(!['feelings', 'values', 'knowing'].includes(q.category), id);
  }
});

test('questions about sadness, worries or conflict are never used', () => {
  for (const id of ['q-worry', 'q-comfort', 'q-me-lost-thing', 'q-fe-lonely', 'q-fa-silly-argument', 'q-fu-worry-ahead', 'q-unknown']) {
    assert.equal(flashbackKind(id), null, id);
  }
  assert.equal(flashbackKind('q-fv-breakfast'), 'taste');
});

test('after half a year every family has enough questions for a Flashback', () => {
  const start = '2026-12-28';
  for (const age of [3, 6, 12]) {
    const family: Family = {
      id: 'f', name: 'x', createdAt: start, members: [
        { id: 'a', firstName: 'A', ageGroup: 'adult', avatar: 'cat', role: 'parent' },
        { id: 'b', firstName: 'B', ageGroup: 'child', birthDate: addDays(start, -Math.round((age + 0.05) * 365.25)), avatar: 'initial', role: 'child' },
      ],
    };
    const entries: Entry[] = [];
    for (let i = 0; i < 182; i++) {
      const date = addDays(start, i);
      const { question } = questionForDay(date, family, DEFAULT_SETTINGS, entries);
      entries.push({ id: date, date, questionId: question.id, speakingOrder: ['a', 'b'], answers: [] });
    }
    const usable = new Set(entries.map((e) => e.questionId).filter((id) => flashbackKind(id)));
    assert.ok(usable.size >= 30, `age ${age}: ${usable.size}`);
  }
});
