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
