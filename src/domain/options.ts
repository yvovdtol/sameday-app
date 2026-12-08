import type { Frequency, QuestionCategory, Region, Tradition } from './types';

export const TRADITIONS: Tradition[] = ['secular', 'christian', 'islamic', 'jewish', 'hindu', 'lunar'];
export const REGIONS: Region[] = ['NL', 'BE', 'GB', 'US', 'DE', 'INT'];
export const FREQUENCIES: Frequency[] = ['daily', 'weekdays', 'threePerWeek', 'weekends'];
export const CATEGORIES: QuestionCategory[] = [
  'gratitude',
  'feelings',
  'dreams',
  'family',
  'imagination',
  'values',
  'memories',
  'future',
  'holidays',
];

export function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
