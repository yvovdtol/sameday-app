import type { AppData, Entry, Family, Settings } from '@/domain/types';

/**
 * Storage boundary of the app. The UI only talks to this interface, so the
 * prototype's on-device storage can be swapped for Supabase without touching
 * screens or state management.
 */
export interface SameDayRepository {
  readonly kind: 'local' | 'supabase';
  load(): Promise<AppData | null>;
  /** Replace everything (used for onboarding completion and the demo family). */
  replaceAll(data: AppData): Promise<void>;
  saveFamily(family: Family): Promise<void>;
  saveSettings(familyId: string | null, settings: Settings): Promise<void>;
  saveEntry(familyId: string, entry: Entry): Promise<void>;
  setOnboarded(onboarded: boolean): Promise<void>;
  clear(): Promise<void>;
}
