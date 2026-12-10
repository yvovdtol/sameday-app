import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSupabaseConfigured } from '@/services/supabase/config';

/**
 * Data profiles on one phone.
 *
 * - `main`: the family's own data. Never sent to the cloud by this build.
 * - `test`: a separate, fictional profile (e.g. the example family) for
 *   testing the account and cloud copy on the staging project. It has its own
 *   storage key, so switching never touches the family's own data.
 *
 * The test profile only exists in builds connected to a (staging) Supabase
 * project; production builds always use `main`.
 */
export type Profile = 'main' | 'test';

const PROFILE_KEY = 'sameday:profile';

export const PROFILE_STORAGE: Record<Profile, { data: string; cloud: string }> = {
  main: { data: 'sameday:data:v1', cloud: 'sameday:cloud:v1' },
  test: { data: 'sameday:test:data:v1', cloud: 'sameday:test:cloud:v1' },
};

export const testProfileAvailable = () => isSupabaseConfigured();

export async function loadProfile(): Promise<Profile> {
  if (!testProfileAvailable()) return 'main';
  const stored = await AsyncStorage.getItem(PROFILE_KEY).catch(() => null);
  return stored === 'test' ? 'test' : 'main';
}

export async function saveProfile(profile: Profile): Promise<void> {
  if (profile === 'main') await AsyncStorage.removeItem(PROFILE_KEY);
  else if (testProfileAvailable()) await AsyncStorage.setItem(PROFILE_KEY, 'test');
}
