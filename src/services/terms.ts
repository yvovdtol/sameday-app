import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Which version of the terms of use was accepted on this device, and when.
 * Stored on its own (not inside the family data) and only on this device.
 * This records agreement to the terms; it is not consent under the GDPR.
 */
export interface TermsAcceptance {
  version: string;
  /** yyyy-mm-dd */
  date: string;
}

export const TERMS_KEY = 'sameday:terms:v1';

export async function loadTermsAcceptance(): Promise<TermsAcceptance | null> {
  try {
    const raw = await AsyncStorage.getItem(TERMS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed.version === 'string' && typeof parsed.date === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveTermsAcceptance(acceptance: TermsAcceptance): Promise<void> {
  await AsyncStorage.setItem(TERMS_KEY, JSON.stringify(acceptance));
}

export async function clearTermsAcceptance(): Promise<void> {
  await AsyncStorage.removeItem(TERMS_KEY);
}

/** True when the accepted version is the current one. */
export const termsCurrent = (a: TermsAcceptance | null | undefined, version: string) => !!a && a.version === version;
