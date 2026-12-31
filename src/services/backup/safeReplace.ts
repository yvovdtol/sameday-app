import type { AppData } from '@/domain/types';
import type { SameDayRepository } from '@/services/repositories/types';
import { getDataCipher, type DataCipher } from '@/services/storage/dataCipher';
import { readLarge, removeLarge, writeLarge } from '@/services/storage/largeValue';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Replace the data on this device with restored data, without ever losing
 * what was there:
 * 1. the current data is copied aside (encrypted) first;
 * 2. the restored data is written and read back to verify it;
 * 3. on any problem the previous data is written back;
 * 4. only after success is the copy removed.
 * If the app stops halfway, `finishInterruptedRestore` sorts it out at the
 * next start.
 */
export async function replaceDataSafely(
  repo: SameDayRepository,
  next: AppData,
  copyKey: string,
  cipher: DataCipher = getDataCipher(),
): Promise<void> {
  let previous: AppData | null = null;
  try {
    previous = await repo.load();
  } catch (err) {
    // What is stored cannot be opened: exactly when a family needs its backup.
    if (!repo.setAside) throw err;
    await repo.setAside();
  }
  if (previous) await writeLarge(copyKey, await cipher.encode(JSON.stringify(previous)));
  try {
    await repo.replaceAll(next);
    const check = await repo.load();
    if (!same(check, JSON.parse(JSON.stringify(next)))) throw new Error('restored data did not read back');
  } catch (err) {
    if (previous) await repo.replaceAll(previous);
    throw err;
  }
  await removeLarge(copyKey);
}

/** At start-up: undo a restore that stopped halfway, or drop a copy no longer needed. */
export async function finishInterruptedRestore(
  repo: SameDayRepository,
  copyKey: string,
  cipher: DataCipher = getDataCipher(),
): Promise<'none' | 'cleaned' | 'rolledBack'> {
  const copy = await readLarge(copyKey);
  if (!copy) return 'none';
  try {
    if (await repo.load()) {
      // The current data is readable: the restore finished or never started.
      await removeLarge(copyKey);
      return 'cleaned';
    }
  } catch {
    // unreadable: fall through and put the previous data back
  }
  await repo.replaceAll(JSON.parse(await cipher.decode(copy)) as AppData);
  await removeLarge(copyKey);
  return 'rolledBack';
}

export const restoreCopyKey = (storageKey: string) => `${storageKey}:before-restore`;
