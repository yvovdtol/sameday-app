import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData, Entry, Family, Highlight, Settings } from '@/domain/types';
import type { SameDayRepository } from './types';

const STORAGE_KEY = 'sameday:data:v1';

/**
 * Prototype repository: everything lives on the device.
 * Writes are serialised so quick successive saves never overwrite each other.
 */
export function createLocalRepository(): SameDayRepository {
  let queue: Promise<unknown> = Promise.resolve();

  async function read(): Promise<AppData | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AppData;
    } catch {
      return null;
    }
  }

  function update(mutate: (data: AppData) => AppData): Promise<void> {
    const next = queue.then(async () => {
      const current = await read();
      if (!current) return;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mutate(current)));
    });
    queue = next.catch(() => undefined);
    return next;
  }

  return {
    kind: 'local',
    load: read,
    async replaceAll(data) {
      await queue;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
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
      await AsyncStorage.removeItem(STORAGE_KEY);
    },
  };
}
