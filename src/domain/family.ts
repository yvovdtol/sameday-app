import type { AppData, Entry, Family, FamilyMember, Guest } from './types';
import { daysBetween, toISODate } from '@/utils/date';

/** Members currently at the table (archived members keep their memories but get no turns). */
export function activeMembers(family: Family | null | undefined): FamilyMember[] {
  return (family?.members ?? []).filter((m) => !m.archived);
}

/** Most visitors that can join one evening, and the longest name for one. */
export const MAX_GUESTS = 6;
export const GUEST_NAME_MAX = 30;

/**
 * A visitor shown like a member for one evening: their initial on a soft
 * circle. Never part of the family, never given an age.
 */
export function guestAsMember(g: Guest): FamilyMember {
  return { id: g.id, firstName: g.name, avatar: 'initial', avatarTone: 'sky', role: 'parent', ageGroup: 'adult' };
}

/** Is this id one of the evening's visitors? */
export const isGuest = (entry: Pick<Entry, 'guests'> | undefined, id: string) =>
  !!entry?.guests?.some((g) => g.id === id);

/** The family members plus that evening's visitors, to look up who gave an answer. */
export function peopleOf(entry: Pick<Entry, 'guests'> | undefined, members: FamilyMember[]): FamilyMember[] {
  return entry?.guests?.length ? [...members, ...entry.guests.map(guestAsMember)] : members;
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

/** Days without a backup before Today shows a quiet suggestion. */
export const BACKUP_NUDGE_DAYS = 60;

/**
 * A subtle "no backup for a while" card on Today: only once there are some
 * memories worth keeping, after 60 days without a backup, and never again
 * within 30 days after "later".
 */
export function backupNudgeDue(data: AppData, today: string): boolean {
  if (!data.onboarded || data.entries.length < 5) return false;
  const { lastBackupAt, backupNudgeAfter } = data.settings;
  if (backupNudgeAfter && today < backupNudgeAfter) return false;
  const first = data.entries.reduce((min, e) => (e.date < min ? e.date : min), today);
  const since = lastBackupAt ? toISODate(new Date(lastBackupAt)) : first;
  return daysBetween(since, today) >= BACKUP_NUDGE_DAYS;
}
