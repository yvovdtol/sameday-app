/**
 * Supabase configuration comes from public Expo env vars (see .env.example).
 * Only the publishable (anon) key belongs in the app; data access is protected by Row Level
 * Security policies (supabase/migrations). Never ship a service-role key.
 */
export const supabaseConfig = {
  url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  anonKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export const isSupabaseConfigured = (): boolean =>
  supabaseConfig.url.length > 0 && supabaseConfig.anonKey.length > 0;
