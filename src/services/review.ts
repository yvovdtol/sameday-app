import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { Linking, Platform } from 'react-native';
import { STORE } from '@/config/links';
import { mayRequestReview, parseReviewRecord, withRequest } from '@/domain/review';

/**
 * Store ratings (src/domain/review.ts has the rules).
 *
 * The record of earlier requests is a small technical note on this device. It
 * holds no family content, survives app updates, and is deliberately kept
 * when "delete all data" is used, so the app does not start asking again.
 */
export const REVIEW_KEY = 'sameday:review-requests';

const nativeOnly = Platform.OS === 'ios' || Platform.OS === 'android';

/**
 * Hands a rating request to the store, if the rules allow it. Call it only at
 * a quiet moment, after a finished conversation has been saved and closed.
 *
 * - iOS: Apple shows its dialog at most a few times a year, and never in
 *   TestFlight (then isAvailableAsync is false and nothing is counted).
 * - Android: Google decides itself whether the card appears (quota).
 */
export async function maybeRequestReview(completed: number): Promise<void> {
  if (!nativeOnly || __DEV__) return;
  try {
    const record = parseReviewRecord(await AsyncStorage.getItem(REVIEW_KEY));
    if (!mayRequestReview(record, completed)) return;
    if (!(await StoreReview.isAvailableAsync())) return;
    await AsyncStorage.setItem(REVIEW_KEY, JSON.stringify(withRequest(record)));
    await StoreReview.requestReview();
  } catch {
    // A rating request is never worth an error for the family.
  }
}

/** Link for "Rate SameDay" in Settings, or null where there is no store page (yet). */
export function storeReviewUrl(): string | null {
  if (Platform.OS === 'ios') {
    return STORE.appStoreId ? `itms-apps://itunes.apple.com/app/id${STORE.appStoreId}?action=write-review` : null;
  }
  if (Platform.OS === 'android') return `market://details?id=${STORE.androidPackage}&showAllReviews=true`;
  return null;
}

/** Opens the store page to write a review; falls back to the web page of the store. */
export async function openStoreReview(): Promise<void> {
  const url = storeReviewUrl();
  if (!url) return;
  const web =
    Platform.OS === 'ios'
      ? `https://apps.apple.com/app/id${STORE.appStoreId}?action=write-review`
      : `https://play.google.com/store/apps/details?id=${STORE.androidPackage}&showAllReviews=true`;
  try {
    await Linking.openURL(url);
  } catch {
    await Linking.openURL(web).catch(() => undefined);
  }
}
