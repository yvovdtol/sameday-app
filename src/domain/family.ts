import type { AppData, Family, FamilyMember } from './types';

/** Members currently at the table (archived members keep their memories but get no turns). */
export function activeMembers(family: Family | null | undefined): FamilyMember[] {
  return (family?.members ?? []).filter((m) => !m.archived);
}

/** Members who left the table; their answers and highlights stay in the memories. */
export function archivedMembers(family: Family | null | undefined): FamilyMember[] {
  return (family?.members ?? []).filter((m) => m.archived);
}

/** Does a member appear anywhere in the saved memories? */
export function hasMemories(data: AppData, memberId: string): boolean {
  return (
    data.entries.some((e) => e.answers.some((a) => a.memberId === memberId)) ||
    data.highlights.some((h) => h.memberId === memberId)
  );
}

/**
 * Remove a member and everything they said for good: their answers, highlights
 * and their birthday. An evening where nobody else answered disappears too.
 */
export function withoutMember(data: AppData, memberId: string): AppData {
  if (!data.family) return data;
  const entries = data.entries
    .map((e) => ({
      ...e,
      answers: e.answers.filter((a) => a.memberId !== memberId),
      speakingOrder: e.speakingOrder.filter((id) => id !== memberId),
    }))
    .filter((e) => e.answers.length > 0);
  return {
    ...data,
    family: { ...data.family, members: data.family.members.filter((m) => m.id !== memberId) },
    entries,
    highlights: data.highlights.filter((h) => h.memberId !== memberId),
    specialDays: data.specialDays.filter((d) => d.memberId !== memberId),
  };
}

/**
 * Once a year SameDay asks, in passing, whether the ages are still right
 * (ages are estimates, not birth dates). Due a year after the family started
 * or after the last check; "that's right" postpones it another year.
 */
export function ageCheckDue(family: Family | null | undefined, lastAgeCheck: string | undefined, today: string): boolean {
  if (!family || activeMembers(family).length === 0) return false;
  const since = lastAgeCheck ?? family.createdAt.slice(0, 10);
  const next = `${Number(since.slice(0, 4)) + 1}${since.slice(4, 10)}`;
  return today >= next;
}
