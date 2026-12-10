import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { createLocalRepository } from '@/services/repositories/localRepository';
import { isSupabaseConfigured } from '@/services/supabase/config';
import { createId } from '@/utils/random';
import type { CloudService } from './service';
import type { SyncState } from './syncedRepository';

const STATE_KEY = 'sameday:cloud:v1';
let service: CloudService | null | undefined;

/**
 * The account and cloud service, or null when this build has no Supabase
 * project configured (production builds, for now). Loads the Supabase SDK
 * only when it is needed.
 */
export function getCloud(): CloudService | null {
  if (service !== undefined) return service;
  if (!isSupabaseConfigured()) return (service = null);
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { getSupabase } = require('@/services/supabase/client') as typeof import('@/services/supabase/client');
  const { createSupabaseRepository } =
    require('@/services/repositories/supabaseRepository') as typeof import('@/services/repositories/supabaseRepository');
  const { createCloudService } = require('./service') as typeof import('./service');
  /* eslint-enable @typescript-eslint/no-require-imports */
  const client = getSupabase()!;
  service = createCloudService({
    local: createLocalRepository(),
    client,
    cloudRepo: createSupabaseRepository(client),
    newId: createId,
    async discardCloudFamily(familyId) {
      const { error } = await client.from('families').delete().eq('id', familyId);
      if (error) throw error;
    },
    store: {
      async get() {
        const raw = await AsyncStorage.getItem(STATE_KEY);
        return raw ? (JSON.parse(raw) as SyncState) : null;
      },
      set: (state) => AsyncStorage.setItem(STATE_KEY, JSON.stringify(state)),
    },
  });
  // Send waiting changes when the app comes back to the foreground.
  AppState.addEventListener('change', (s) => {
    if (s === 'active') void service?.sync.flush();
  });
  return service;
}

export const cloudAvailable = () => isSupabaseConfigured();
