import * as SecureStore from 'expo-secure-store';

/**
 * Auth-session storage for Supabase backed by the iOS Keychain / Android
 * Keystore. SecureStore values are limited in size, so long sessions are
 * split into chunks.
 */
const CHUNK_SIZE = 1800;

const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');

export const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    const k = safeKey(key);
    const count = await SecureStore.getItemAsync(`${k}.chunks`);
    if (!count) return SecureStore.getItemAsync(k);
    const parts = await Promise.all(
      Array.from({ length: Number(count) }, (_, i) => SecureStore.getItemAsync(`${k}.${i}`)),
    );
    return parts.every((p) => p !== null) ? parts.join('') : null;
  },
  async setItem(key: string, value: string): Promise<void> {
    const k = safeKey(key);
    await secureSessionStorage.removeItem(key);
    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, 'gs')) ?? [''];
    await Promise.all(chunks.map((c, i) => SecureStore.setItemAsync(`${k}.${i}`, c)));
    await SecureStore.setItemAsync(`${k}.chunks`, String(chunks.length));
  },
  async removeItem(key: string): Promise<void> {
    const k = safeKey(key);
    const count = Number((await SecureStore.getItemAsync(`${k}.chunks`)) ?? 0);
    await Promise.all([
      SecureStore.deleteItemAsync(k),
      SecureStore.deleteItemAsync(`${k}.chunks`),
      ...Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(`${k}.${i}`)),
    ]);
  },
};
