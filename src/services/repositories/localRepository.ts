import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData, Entry, Family, Highlight, Settings } from '@/domain/types';
import { createDataCipher, type DataCipher } from '@/services/storage/dataCipher';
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
  cipher: DataCipher = createDataCipher(),
  storageKey: string = STORAGE_KEY,
): SameDayRepository {
  let queue: Promise<unknown> = Promise.resolve();
  const backupKey = storageKey === STORAGE_KEY ? BACKUP_KEY : `${storageKey}:unreadable`;

  const write = async (data: AppData) =>
    AsyncStorage.setItem(storageKey, await cipher.encode(JSON.stringify(data)));

  async function read(): Promise<AppData | null> {
    const raw = await AsyncStorage.getItem(storageKey);
    if (!raw) return null;
    try {
      return JSON.parse(await cipher.decode(raw)) as AppData;
    } catch (err) {
      // Never lose unreadable data: keep a copy aside (the first one wins) so it
      // can be recovered later, then report the problem instead of acting empty.
      if (!(await AsyncStorage.getItem(backupKey))) await AsyncStorage.setItem(backupKey, raw);
      throw err;
    }
  }

  function update(mutate: (data: AppData) => AppData): Promise<void> {
    const next = queue.then(async () => {
      const current = await read().catch(() => null);
      if (!current) return;
      await write(mutate(current));
    });
    queue = next.catch(() => undefined);
    return next;
  }

  return {
    kind: 'local',
    load: read,
    async replaceAll(data) {
      await queue;
      await write(data);
    },
    saveFamily: (family: Family) => update((d) => ({ ...d, family })),
    saveSettings: (_familyId: string | null, settings: Settings) => update((d) => ({ ...d, settings })),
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
    async clear() {
      await queue;
      // The unreadable copy is family data too: "delete everything" removes it as well.
      await AsyncStorage.multiRemove([storageKey, backupKey]);
    },
  };
}
