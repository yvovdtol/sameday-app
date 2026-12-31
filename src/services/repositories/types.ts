import type { AppData, Entry, Family, Highlight, Settings, SpecialDay } from '@/domain/types';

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
  /** Replace the highlights of one day (empty texts are removed). */
  saveHighlights(familyId: string, date: string, highlights: Highlight[]): Promise<void>;
  /** Family days and today's chosen question. */
  saveMeta(familyId: string, meta: { specialDays: SpecialDay[]; questionOverrides: Record<string, string> }): Promise<void>;
  setOnboarded(onboarded: boolean): Promise<void>;
  /**
   * Move data that cannot be opened out of the way, so the family can start again
   * or restore a backup. It stays on the device until "delete all data". Only
   * after the family chose this.
   */
  setAside?(): Promise<void>;
  clear(): Promise<void>;
}
