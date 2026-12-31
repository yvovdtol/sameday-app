import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { readLarge } from './largeValue';
import { fromBase64, fromHex, toBase64, toHex, utf8Decode, utf8Encode } from '@/utils/bytes';

/**
 * Encryption of the family data stored on the device.
 *
 * - The data is sealed with XChaCha20-Poly1305 (authenticated: any change to
 *   the stored text is detected instead of silently read).
 * - The 256-bit key is generated on the device and kept in the iOS Keychain /
 *   Android Keystore via expo-secure-store; it never leaves the device and is
 *   never written to AsyncStorage.
 * - Where no secure key store exists (the web preview) the data stays as plain
 *   JSON, exactly as before.
 * - Plain JSON written by older versions is still read; it is encrypted on the
 *   next save.
 */
export const ENCRYPTED_PREFIX = 'sdenc1:';
const KEY_NAME = 'sameday.datakey.v1';
const NONCE_BYTES = 24;

export type DataCipher = {
  /** Whether new writes are encrypted. */
  readonly encrypts: () => Promise<boolean>;
  encode(json: string): Promise<string>;
  decode(stored: string): Promise<string>;
};

export const isEncrypted = (stored: string) => stored.startsWith(ENCRYPTED_PREFIX);

/** Where the family's data lives (the family's own, and the fictional test profile). */
const FAMILY_KEYS = ['sameday:data:v1', 'sameday:test:data:v1'];
async function familyDataIsEncrypted(): Promise<boolean> {
  for (const k of FAMILY_KEYS) {
    const raw = await readLarge(k);
    if (raw && isEncrypted(raw)) return true;
  }
  return false;
}

let shared: DataCipher | null = null;
/** One cipher for the whole app, so the key is created at most once. */
export function getDataCipher(): DataCipher {
  shared ??= createDataCipher();
  return shared;
}

// --- key handling ---

/**
 * Builds the cipher. `store` and `random` are injectable for tests; the app
 * uses expo-secure-store and expo-crypto.
 */
export function createDataCipher(
  store: Pick<typeof SecureStore, 'getItemAsync' | 'setItemAsync' | 'isAvailableAsync'> = SecureStore,
  random: (n: number) => Promise<Uint8Array> = getRandomBytesAsync,
  hasEncryptedData: () => Promise<boolean> = familyDataIsEncrypted,
): DataCipher {
  let available: Promise<boolean> | null = null;
  let key: Uint8Array | null = null;
  let creating: Promise<Uint8Array> | null = null;
  // ThisDeviceOnly: the key never travels in an iCloud or iTunes backup and is not restored
  // on another device, so backed-up ciphertext cannot be read there (iOS only; Android ignores it).
  const options = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

  const encrypts = () => {
    available ??= store.isAvailableAsync().catch(() => false);
    return available;
  };

  /** Reads the key; creates one only when asked (never while decrypting). */
  async function getKey(create: boolean): Promise<Uint8Array | null> {
    if (key) return key;
    const hex = await store.getItemAsync(KEY_NAME, options);
    if (hex && /^[0-9a-f]{64}$/.test(hex)) {
      key = fromHex(hex);
      return key;
    }
    if (!create) return null;
    // One at a time: two first saves at the same moment must not each make a key.
    creating ??= createKey().finally(() => {
      creating = null;
    });
    return creating;
  }

  async function createKey(): Promise<Uint8Array> {
    // The key store can briefly give nothing back while there is data that needs
    // the existing key. A new key would make that data unreadable for good.
    if (await hasEncryptedData()) throw new Error('encryption key missing');
    const fresh = await random(32);
    if (fresh.length !== 32) throw new Error('random source failed');
    await store.setItemAsync(KEY_NAME, toHex(fresh), options);
    // Read it back so a failed keychain write never leaves data we cannot open.
    if ((await store.getItemAsync(KEY_NAME, options)) !== toHex(fresh)) {
      throw new Error('could not store the encryption key');
    }
    key = fresh;
    return fresh;
  }

  return {
    encrypts,
    async encode(json) {
      if (!(await encrypts())) return json;
      const k = (await getKey(true))!;
      const nonce = await random(NONCE_BYTES);
      const sealed = xchacha20poly1305(k, nonce).encrypt(utf8Encode(json));
      const payload = new Uint8Array(NONCE_BYTES + sealed.length);
      payload.set(nonce);
      payload.set(sealed, NONCE_BYTES);
      return ENCRYPTED_PREFIX + toBase64(payload);
    },
    async decode(stored) {
      if (!isEncrypted(stored)) return stored; // plain JSON from older versions
      const k = await getKey(false);
      if (!k) throw new Error('encryption key missing');
      const payload = fromBase64(stored.slice(ENCRYPTED_PREFIX.length));
      if (payload.length <= NONCE_BYTES) throw new Error('encrypted data too short');
      const nonce = payload.subarray(0, NONCE_BYTES);
      const opened = xchacha20poly1305(k, nonce).decrypt(payload.subarray(NONCE_BYTES));
      return utf8Decode(opened);
    },
  };
}

export const _test = { utf8Encode, utf8Decode, toBase64, fromBase64 };
