import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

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

let shared: DataCipher | null = null;
/** One cipher for the whole app, so the key is created at most once. */
export function getDataCipher(): DataCipher {
  shared ??= createDataCipher();
  return shared;
}

// --- byte helpers (no reliance on TextEncoder/TextDecoder/btoa in Hermes) ---

function utf8Encode(str: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const d = str.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00);
        i++;
      }
    }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return Uint8Array.from(out);
}

function utf8Decode(bytes: Uint8Array): string {
  let s = '';
  const chunk: number[] = [];
  const flush = () => {
    s += String.fromCharCode(...chunk);
    chunk.length = 0;
  };
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i++];
    let c: number;
    if (b < 0x80) c = b;
    else if (b < 0xe0) c = ((b & 31) << 6) | (bytes[i++] & 63);
    else if (b < 0xf0) c = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    else c = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    if (c >= 0x10000) {
      c -= 0x10000;
      chunk.push(0xd800 + (c >> 10), 0xdc00 + (c & 1023));
    } else chunk.push(c);
    if (chunk.length > 4096) flush();
  }
  flush();
  return s;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function toBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    out += i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? B64[n & 63] : '=';
  }
  return out;
}

function fromBase64(str: string): Uint8Array {
  const clean = str.replace(/=+$/, '');
  if (/[^A-Za-z0-9+/]/.test(clean)) throw new Error('invalid base64');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let bits = 0;
  let value = 0;
  let o = 0;
  for (const ch of clean) {
    value = (value << 6) | B64.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (value >> bits) & 255;
    }
  }
  return out;
}

const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const fromHex = (h: string) => Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));

// --- key handling ---

/**
 * Builds the cipher. `store` and `random` are injectable for tests; the app
 * uses expo-secure-store and expo-crypto.
 */
export function createDataCipher(
  store: Pick<typeof SecureStore, 'getItemAsync' | 'setItemAsync' | 'isAvailableAsync'> = SecureStore,
  random: (n: number) => Promise<Uint8Array> = getRandomBytesAsync,
): DataCipher {
  let available: Promise<boolean> | null = null;
  let key: Uint8Array | null = null;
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
    const fresh = await random(32);
    if (fresh.length !== 32) throw new Error('random source failed');
    await store.setItemAsync(KEY_NAME, toHex(fresh), options);
    // Read it back so a failed keychain write never leaves data we cannot open.
    if ((await store.getItemAsync(KEY_NAME, options)) !== toHex(fresh)) {
      throw new Error('could not store the encryption key');
    }
    key = fresh;
    return key;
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
