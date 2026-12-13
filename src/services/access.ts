import AsyncStorage from '@react-native-async-storage/async-storage';
import { sanitizeAccess, type AccessRecord, type Entitlement } from '@/domain/access';
import { getDataCipher } from '@/services/storage/dataCipher';

/**
 * Trial start and last use, on this device only and encrypted like the family
 * data (docs/PROJECTBESLUITEN.md, P1–P6). No device identifier, no account,
 * nothing sent anywhere. While payments are off (src/config/commerce.ts)
 * nothing is written here.
 */
export const ACCESS_KEY = 'sameday:access:v1';

export async function loadAccess(): Promise<AccessRecord> {
  try {
    const raw = await AsyncStorage.getItem(ACCESS_KEY);
    if (!raw) return {};
    return sanitizeAccess(JSON.parse(await getDataCipher().decode(raw))) ?? {};
  } catch {
    return {};
  }
}

export async function saveAccess(record: AccessRecord): Promise<void> {
  if (!record.trialStartedAt && !record.lastSeenAt) return;
  await AsyncStorage.setItem(ACCESS_KEY, await getDataCipher().encode(JSON.stringify(record)));
}

export async function clearAccess(): Promise<void> {
  await AsyncStorage.removeItem(ACCESS_KEY);
}

/**
 * Where the subscription status will come from: the App Store or Google Play
 * (StoreKit / Play Billing), never from a backup or a SameDay server. Not
 * implemented: no purchase library is included while payments are off.
 */
export interface EntitlementProvider {
  /** Current status from the store, or the cached one when offline. */
  current(): Promise<Entitlement | null>;
  /** "Restore purchases": asks the store for this Apple ID / Google account. */
  restore(): Promise<Entitlement | null>;
}

export const noEntitlements: EntitlementProvider = {
  current: async () => null,
  restore: async () => null,
};
