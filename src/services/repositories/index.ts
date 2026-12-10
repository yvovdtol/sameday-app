import { isSupabaseConfigured } from '@/services/supabase/config';
import { createLocalRepository } from './localRepository';
import type { SameDayRepository } from './types';

export type { SameDayRepository } from './types';

/**
 * Picks the storage backend. The prototype always uses on-device storage.
 * Once authentication screens exist, flip USE_SUPABASE and the app reads and
 * writes through Supabase instead (see docs/ARCHITECTURE.md).
 */
const USE_SUPABASE = false;

export function createRepository(): SameDayRepository {
  if (USE_SUPABASE && isSupabaseConfigured()) {
    // Required lazily so the prototype never loads the Supabase SDK.
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { getSupabase } = require('@/services/supabase/client') as typeof import('@/services/supabase/client');
    const { createSupabaseRepository } =
      require('./supabaseRepository') as typeof import('./supabaseRepository');
    /* eslint-enable @typescript-eslint/no-require-imports */
    return createSupabaseRepository(getSupabase()!);
  }
  // Builds with a (staging) Supabase project: still local first, plus an
  // optional cloud copy once a parent signs in and links the family.
  if (isSupabaseConfigured()) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCloud } = require('@/services/cloud') as typeof import('@/services/cloud');
    const cloud = getCloud();
    if (cloud) return cloud.repo;
  }
  return createLocalRepository();
}
