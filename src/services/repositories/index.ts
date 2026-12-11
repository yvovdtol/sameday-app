import type { Profile } from '@/services/profile';
import { PROFILE_STORAGE } from '@/services/profile';
import { createLocalRepository } from './localRepository';
import type { SameDayRepository } from './types';

export type { SameDayRepository } from './types';

/**
 * Picks the storage for a profile.
 * - `main` (the family's own data): on this device only. Never sent anywhere.
 * - `test` (fictional data, staging builds only): on this device, plus an
 *   optional cloud copy once a parent signs in and links it.
 * The cloud as the only storage (`USE_SUPABASE`) is not built yet.
 */
export function createRepository(profile: Profile = 'main'): SameDayRepository {
  if (profile === 'test') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCloud } = require('@/services/cloud') as typeof import('@/services/cloud');
    const cloud = getCloud();
    if (cloud) return cloud.repo;
  }
  return createLocalRepository(undefined, PROFILE_STORAGE[profile].data);
}
