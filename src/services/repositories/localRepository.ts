import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData, Entry, Family, Highlight, Settings } from '@/domain/types';
import { getDataCipher, type DataCipher } from '@/services/storage/dataCipher';
import { readLarge, removeLarge, writeLarge } from '@/services/storage/largeValue';
import type { SameDayRepository } from './types';

export const STORAGE_KEY = 'sameday:data:v1';
/** Copy of stored data that could not be read (kept, never overwritten). */
export const BACKUP_KEY = 'sameday:data:v1:unreadable';

/**
 * Prototype repository: everything lives on the device.
 * Writes are serialised so quick successive saves never overwrite each other.
 * On iOS and Android the stored data is encrypted (see dataCipher.ts).
 */
export function createLocalRepository(
  cipher: DataCipher = getDataCipher(),
  storageKey: string = STORAGE_KEY,
): SameDayRepository {
  let queue: Promise<unknown> = Promise.resolve();
  const backupKey = storageKey === STORAGE_KEY ? BACKUP_KEY : `${storageKey}:unreadable`;

  const write = async (data: AppData) =>
    writeLarge(storageKey, await cipher.encode(JSON.stringify(data)));

  async function read(): Promise<AppData | null> {
    const raw = await readLarge(storageKey);
    if (!raw) return null;
    try {
      return JSON.parse(await cipher.decode(raw)) as AppData;
    } catch (err) {
      // Never lose unreadable data: keep a copy aside (the first one wins) so it
      // can be recovered later, then report the problem instead of acting empty.
      if (!(await AsyncStorage.getItem(backupKey))) await writeLarge(backupKey, raw);
      throw err;
    }
  }

  /** Everything that writes waits its turn, so no two writes ever mix. */
  function enqueue<T>(work: () => Promise<T>): Promise<T> {
    const next = queue.then(work);
    queue = next.catch(() => undefined);
    return next;
  }

  /**
   * Change part of the stored data. When it cannot be read, the save fails (and
   * the family is told) instead of being dropped without a word; what is stored
   * is never overwritten with something incomplete.
   */
  const update = (mutate: (data: AppData) => AppData, required = true): Promise<void> =>
    enqueue(async () => {
      const current = await read();
      if (current) return write(mutate(current));
      if (required) throw new Error('no stored data to add to');
    });

  return {
    kind: 'local',
    load: read,
    replaceAll: (data) => enqueue(() => write(data)),
    saveFamily: (family: Family) => update((d) => ({ ...d, family })),
    saveSettings: (_familyId: string | null, settings: Settings) => update((d) => ({ ...d, settings }), false), // before the first steps there is nothing yet
    saveEntry: (_familyId: string, entry: Entry) =>
      update((d) => ({
        ...d,
        entries: [...d.entries.filter((e) => e.id !== entry.id), entry],
      })),
    saveHighlights: (_familyId: string, date: string, highlights: Highlight[]) =>
      update((d) => ({
        ...d,
        highlights: [...(d.highlights ?? []).filter((h) => h.date !== date), ...highlights],
      })),
    saveMeta: (_familyId: string, meta) => update((d) => ({ ...d, ...meta })),
    setOnboarded: (onboarded: boolean) => update((d) => ({ ...d, onboarded })),
    setAside: () =>
      enqueue(async () => {
        const raw = await readLarge(storageKey);
        if (!raw) return;
        const kept = await readLarge(backupKey).catch(() => null);
        // The first copy stays; other data gets a copy of its own.
        if (kept !== raw) await writeLarge(kept === null ? backupKey : `${backupKey}:${Date.now()}`, raw);
        await removeLarge(storageKey);
      }),
    clear: () =>
      enqueue(async () => {
        // Unreadable copies are family data too: "delete everything" removes them as well.
        const all = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[]);
        await AsyncStorage.multiRemove([storageKey, backupKey, ...all.filter((k) => k.startsWith(`${storageKey}:part:`) || k.startsWith(`${backupKey}:`))]);
      }),
  };
}
