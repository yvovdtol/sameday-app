import type { AppData } from '@/domain/types';
import type { SameDayRepository } from './repositories/types';

/**
 * Moving a family's memories from this device to the cloud – once, carefully.
 *
 * Rules (never break these):
 * 1. Local data is never deleted or changed by the migration. The device copy
 *    stays as it is until the family itself chooses to remove it.
 * 2. Nothing in the cloud is overwritten: when the signed-in account already
 *    has a family, the migration stops and asks the family what to do.
 * 3. Success is only reported after reading everything back and comparing it
 *    with the local data.
 *
 * STATUS: prepared and unit-tested with a fake repository; NOT yet run
 * against a real Supabase project. See docs/ARCHITECTURE.md → "Supabase activeren".
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The cloud uses UUIDs for families, members and entries. Older local data
 * (and the example family) can have other ids: give those a fresh UUID and
 * update every reference, so answers stay with the right person.
 */
export function prepareForCloud(data: AppData, newId: () => string): { data: AppData; idMap: Record<string, string> } {
  const idMap: Record<string, string> = {};
  const map = (id: string) => {
    if (UUID.test(id)) return id;
    return (idMap[id] ??= newId());
  };
  const family = data.family
    ? { ...data.family, id: map(data.family.id), members: data.family.members.map((m) => ({ ...m, id: map(m.id) })) }
    : null;
  return {
    idMap,
    data: {
      ...data,
      family,
      entries: data.entries.map((e) => ({
        ...e,
        id: map(e.id),
        speakingOrder: e.speakingOrder.map(map),
        ...(e.absent ? { absent: e.absent.map(map) } : null),
        ...(e.guests ? { guests: e.guests.map((g) => ({ ...g, id: map(g.id) })) } : null),
        answers: e.answers.map((a) => ({ ...a, memberId: map(a.memberId) })),
      })),
      highlights: data.highlights.map((h) => ({ ...h, memberId: map(h.memberId) })),
      specialDays: data.specialDays.map((d) => (d.memberId ? { ...d, memberId: map(d.memberId) } : d)),
    },
  };
}

export interface MigrationCheck {
  members: [local: number, cloud: number];
  entries: [local: number, cloud: number];
  answers: [local: number, cloud: number];
  highlights: [local: number, cloud: number];
  specialDays: [local: number, cloud: number];
  /** Written answers whose text differs or is missing in the cloud. */
  mismatchedAnswers: number;
  ok: boolean;
}

/** Compare what was sent with what the cloud gives back. */
export function compareData(local: AppData, cloud: AppData): MigrationCheck {
  const written = (d: AppData) => d.entries.flatMap((e) => e.answers.filter((a) => a.answer?.trim()).map((a) => ({ e, a })));
  const cloudAnswers = new Map(written(cloud).map(({ e, a }) => [`${e.id}|${a.memberId}`, a.answer]));
  const localWritten = written(local);
  const mismatchedAnswers = localWritten.filter(({ e, a }) => cloudAnswers.get(`${e.id}|${a.memberId}`) !== a.answer).length;
  const hl = (d: AppData) => d.highlights.filter((h) => h.text.trim()).length;
  const check: MigrationCheck = {
    members: [local.family?.members.length ?? 0, cloud.family?.members.length ?? 0],
    entries: [local.entries.length, cloud.entries.length],
    answers: [localWritten.length, written(cloud).length],
    highlights: [hl(local), hl(cloud)],
    specialDays: [local.specialDays.length, cloud.specialDays.length],
    mismatchedAnswers,
    ok: false,
  };
  check.ok =
    mismatchedAnswers === 0 &&
    (['members', 'entries', 'answers', 'highlights', 'specialDays'] as const).every((k) => check[k][0] === check[k][1]);
  return check;
}

export type MigrationResult =
  | { status: 'nothingToMove' }
  | { status: 'cloudNotEmpty' }
  | { status: 'failed'; step: 'upload' | 'verify'; error?: unknown; check?: MigrationCheck; familyId?: string }
  | { status: 'done'; check: MigrationCheck; idMap: Record<string, string>; data: AppData };

/**
 * Copy local data to an (empty) cloud family. The caller keeps using the
 * local copy until this returns 'done', and even then the local copy is kept
 * as a backup.
 */
export async function migrateLocalToCloud(
  local: AppData,
  cloud: Pick<SameDayRepository, 'load' | 'replaceAll'>,
  newId: () => string,
): Promise<MigrationResult> {
  if (!local.family) return { status: 'nothingToMove' };
  const existing = await cloud.load();
  if (existing?.family) return { status: 'cloudNotEmpty' };
  const { data, idMap } = prepareForCloud(local, newId);
  try {
    await cloud.replaceAll(data);
  } catch (error) {
    return { status: 'failed', step: 'upload', error, familyId: data.family!.id };
  }
  let back: AppData | null;
  try {
    back = await cloud.load();
  } catch (error) {
    return { status: 'failed', step: 'verify', error, familyId: data.family!.id };
  }
  if (!back) return { status: 'failed', step: 'verify', familyId: data.family!.id };
  const check = compareData(data, back);
  return check.ok ? { status: 'done', check, idMap, data } : { status: 'failed', step: 'verify', check, familyId: data.family!.id };
}
