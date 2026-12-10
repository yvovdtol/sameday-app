import assert from 'node:assert/strict';

// Tester builds (eas.json profile `beta`) switch the cloud off, even when Supabase variables
// are present by mistake: no test profile, no cloud copy, no Supabase client.
process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.invalid';
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fictief';
process.env.EXPO_PUBLIC_CLOUD_OFF = '1';

const { isSupabaseConfigured } = await import('@/services/supabase/config');
const { testProfileAvailable, loadProfile, saveProfile } = await import('@/services/profile');

assert.equal(isSupabaseConfigured(), false);
assert.equal(testProfileAvailable(), false);
await saveProfile('test');
assert.equal(await loadProfile(), 'main');

console.log('cloud-off tests passed');
