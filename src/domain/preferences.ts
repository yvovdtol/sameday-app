import { QUESTIONS_BY_ID } from '@/content/questions';
import type { Entry, QuestionCategory } from './types';

/**
 * The family's own taste, learned from optional thumbs up/down. It only
 * nudges the order in which questions come: a category is never switched off
 * and a question is never excluded because of feedback.
 */
export interface Preferences {
  question: Map<string, number>;
  category: Map<QuestionCategory, number>;
}

export function familyPreferences(entries: Entry[]): Preferences {
  const question = new Map<string, number>();
  const category = new Map<QuestionCategory, number>();
  for (const e of entries) {
    if (!e.feedback) continue;
    const v = e.feedback === 'up' ? 1 : -1;
    question.set(e.questionId, (question.get(e.questionId) ?? 0) + v);
    const cat = QUESTIONS_BY_ID[e.questionId]?.category;
    if (cat) category.set(cat, (category.get(cat) ?? 0) + v);
  }
  return { question, category };
}

/** Weight of a category in the rotation: liked ones a bit more often, never zero. */
export function categoryWeight(p: Preferences, c: QuestionCategory): number {
  const score = p.category.get(c) ?? 0;
  return Math.min(2, Math.max(0.4, 1 + 0.2 * score));
}

/** Pick by weight with one random number; equal weights behave like a plain pick. */
export function weightedPick<T>(list: T[], weight: (x: T) => number, r: number): T {
  const total = list.reduce((n, x) => n + weight(x), 0);
  let at = r * total;
  for (const x of list) {
    at -= weight(x);
    if (at < 0) return x;
  }
  return list[list.length - 1];
}
