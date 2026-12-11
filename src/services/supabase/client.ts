import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { isSupabaseConfigured, supabaseConfig } from './config';
import { secureSessionStorage } from './secureStorage';

let client: SupabaseClient | null = null;

/** Lazily created Supabase client; null while the app runs in prototype mode. */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(supabaseConfig.url, supabaseConfig.anonKey, {
      auth: {
        // Keychain/Keystore on phones; the web preview (testing only) has none.
        storage: Platform.OS === 'web' ? AsyncStorage : secureSessionStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
    // Refresh the session only while the app is in use (Expo guide).
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client?.auth.startAutoRefresh();
      else client?.auth.stopAutoRefresh();
    });
  }
  return client;
}
