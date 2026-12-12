import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { generateRecoveryCode, isValidRecoveryCode, normalizeRecoveryCode } from '@/domain/backup';

/**
 * The family's recovery code for backups.
 *
 * Made once on this device and kept in the iOS Keychain / Android Keystore
 * (this device only: it never travels in an operating-system backup). The
 * family can show it again in the settings. SameDay never sees it and cannot
 * recover it: without the code a backup cannot be opened.
 *
 * In the web preview (no secure store) it is kept in the browser storage,
 * like the rest of the preview's data.
 */
const CODE_KEY = 'sameday.backupcode.v1';
const WEB_KEY = 'sameday:backupcode:v1';
const options = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

const secure = () => SecureStore.isAvailableAsync().catch(() => false);

export async function getRecoveryCode(): Promise<string | null> {
  const code = (await secure())
    ? await SecureStore.getItemAsync(CODE_KEY, options)
    : await AsyncStorage.getItem(WEB_KEY);
  return code && isValidRecoveryCode(code) ? normalizeRecoveryCode(code) : null;
}

export async function setRecoveryCode(code: string): Promise<void> {
  if (!isValidRecoveryCode(code)) throw new Error('invalid recovery code');
  const value = normalizeRecoveryCode(code);
  if (await secure()) {
    await SecureStore.setItemAsync(CODE_KEY, value, options);
    // Read it back: a backup must never be made with a code that was not kept.
    if ((await SecureStore.getItemAsync(CODE_KEY, options)) !== value) throw new Error('could not store the recovery code');
  } else {
    await AsyncStorage.setItem(WEB_KEY, value);
  }
}

/** The code for new backups; made on first use. */
export async function getOrCreateRecoveryCode(): Promise<{ code: string; created: boolean }> {
  const existing = await getRecoveryCode();
  if (existing) return { code: existing, created: false };
  const code = await generateRecoveryCode(getRandomBytesAsync);
  await setRecoveryCode(code);
  return { code, created: true };
}

/** Part of "delete all data". */
export async function clearRecoveryCode(): Promise<void> {
  if (await secure()) await SecureStore.deleteItemAsync(CODE_KEY, options).catch(() => undefined);
  await AsyncStorage.removeItem(WEB_KEY).catch(() => undefined);
}
