import type { Frequency, QuestionCategory, Tradition } from './types';

export const TRADITIONS: Tradition[] = ['secular', 'christian', 'islamic', 'jewish', 'hindu', 'lunar'];
/** Quick choices for the question days (the days can also be picked one by one). */
export const FREQUENCIES: Exclude<Frequency, 'custom'>[] = ['daily', 'weekdays', 'threePerWeek', 'weekends'];

/** Days per quick choice, 0 = Sunday. */
export const FREQUENCY_DAYS: Record<Exclude<Frequency, 'custom'>, number[]> = {
  daily: [0, 1, 2, 3, 4, 5, 6],
  weekdays: [1, 2, 3, 4, 5],
  threePerWeek: [1, 3, 5],
  weekends: [0, 5, 6],
};

/** The quick choice matching a set of days, or 'custom'. */
export function frequencyFor(days: number[]): Frequency {
  const key = [...days].sort().join(',');
  return FREQUENCIES.find((f) => [...FREQUENCY_DAYS[f]].sort().join(',') === key) ?? 'custom';
}

/** Week days in display order (Monday first). */
export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0];

/**
 * Question categories in display order. 'holidays', 'moments' and 'special'
 * hold the questions for holidays, moments of the year and family days; the
 * others are regular rotation.
 */
export const CATEGORIES: QuestionCategory[] = [
  'gratitude',
  'feelings',
  'dreams',
  'family',
  'knowing',
  'imagination',
  'humor',
  'dilemmas',
  'favorites',
  'values',
  'statements',
  'world',
  'memories',
  'future',
  'holidays',
  'moments',
  'special',
];

/** Catalog version: categories added in a later version are switched on once for existing families. */
export const CATALOG_VERSION = 3;

/** Version of the privacy defaults; 1 = optional sharing is opt-in. */
export const PRIVACY_VERSION = 1;
export const NEW_IN_V2: QuestionCategory[] = ['humor', 'dilemmas', 'favorites', 'knowing', 'world', 'statements', 'special'];
/** Added in catalog version 3: moments of the year. */
export const NEW_IN_V3: QuestionCategory[] = ['moments'];

/** Categories that hold questions for specific days instead of the rotation. */
export const DAY_CATEGORIES: QuestionCategory[] = ['holidays', 'moments', 'special'];

export function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
