/**
 * Ages and age categories (docs/PROJECTBESLUITEN.md, A5).
 *
 * - Children (up to and including 12): age in years. Questions have minimum
 *   ages from 3 to 10 and follow-ups up to 12, and young children (≤7) get
 *   simpler wording, so the year matters here.
 * - Teenagers (13–17) and adults: only the category. No question depends on an
 *   age above 12, so nothing is lost in question quality.
 */
import type { AgeGroup, FamilyMember } from './types';
import { ageOn, todayISO } from '@/utils/date';

/** Oldest age stored in years. */
export const CHILD_MAX_AGE = 12;
/** Ages used for picking and phrasing questions when only a category is known. */
const GROUP_AGE = { teen: 15, adult: 30 } as const;

export function groupForAge(age: number): AgeGroup {
  if (age <= CHILD_MAX_AGE) return 'child';
  if (age <= 17) return 'teen';
  return 'adult';
}

/** The member's category today (a child who turned 13 counts as a teenager). */
export function memberGroup(m: Pick<FamilyMember, 'ageGroup' | 'birthDate' | 'role'>, on: string = todayISO()): AgeGroup {
  if (m.ageGroup === 'teen' || m.ageGroup === 'adult') return m.ageGroup;
  if (m.birthDate) return groupForAge(ageOn(m.birthDate, on));
  return m.role === 'parent' ? 'adult' : 'teen';
}

/** Age in years for children; undefined for teenagers and adults. */
export function childAge(m: Pick<FamilyMember, 'ageGroup' | 'birthDate' | 'role'>, on: string = todayISO()): number | undefined {
  return memberGroup(m, on) === 'child' && m.birthDate ? ageOn(m.birthDate, on) : undefined;
}

/** Age used to choose and phrase questions. */
export function questionAge(m: Pick<FamilyMember, 'ageGroup' | 'birthDate' | 'role'>, on?: string): number {
  const group = memberGroup(m, on);
  return group === 'child' ? childAge(m, on)! : GROUP_AGE[group];
}

/** What is stored with an answer or highlight: the age (children) or the category. */
export function ageStamp(m: FamilyMember, on: string): { age?: number; group?: 'teen' | 'adult' } {
  const group = memberGroup(m, on);
  return group === 'child' ? { age: childAge(m, on) } : { group };
}

export const answerStamp = (m: FamilyMember, on: string) => {
  const s = ageStamp(m, on);
  return s.age !== undefined ? { ageAtAnswer: s.age } : { groupAtAnswer: s.group };
};

export const highlightStamp = (m: FamilyMember, on: string) => {
  const s = ageStamp(m, on);
  return s.age !== undefined ? { ageAtHighlight: s.age } : { groupAtHighlight: s.group };
};

/**
 * Bring a stored member in line with the categories: teenagers and adults
 * lose the reference date; a child who turned 13 becomes a teenager.
 */
export function normalizeMember(m: FamilyMember, on: string = todayISO()): FamilyMember {
  const group = memberGroup(m, on);
  if (m.ageGroup === group && (group === 'child' || m.birthDate === undefined)) return m;
  const next: FamilyMember = { ...m, ageGroup: group };
  if (group !== 'child') delete next.birthDate;
  return next;
}

/** Older answers and highlights: ages of 13 and up become the category. */
export function stampFromAge(age: number | undefined): { age?: number; group?: 'teen' | 'adult' } {
  if (age === undefined || !Number.isFinite(age)) return {};
  const group = groupForAge(age);
  return group === 'child' ? { age } : { group };
}

/** Shown next to a name: "7 jaar", "tiener", or nothing for adults. */
export function ageLabel(
  t: (key: 'common.yearsShort' | 'common.teen', params?: Record<string, string | number>) => string,
  age: number | undefined,
  group?: 'teen' | 'adult',
): string {
  if (age !== undefined) return t('common.yearsShort', { age });
  return group === 'teen' ? t('common.teen') : '';
}
