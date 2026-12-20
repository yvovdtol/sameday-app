/**
 * Public links used in shared messages and cards. Change them here only.
 *
 * The download link stays empty until SameDay is really available in the
 * App Store / Google Play: shared messages then simply leave it out. Never
 * put a placeholder or a not-yet-working link here.
 *
 * It can also be set per build through EXPO_PUBLIC_DOWNLOAD_URL (eas.json /
 * EAS environment variables) without a code change.
 */
const fromEnv = process.env.EXPO_PUBLIC_DOWNLOAD_URL?.trim() ?? '';

export const LINKS = {
  /** Public contact address, shown in the terms and on the public privacy page. */
  contactEmail: 'sameday.familyapp@gmail.com',
  /** Landing page or store link that opens SameDay; null while unpublished. */
  download: /^https:\/\/\S+$/.test(fromEnv) ? fromEnv : (null as string | null),
};

/** Short form of the download link for printing on a share card (no scheme). */
export function displayLink(url: string | null): string | null {
  return url ? url.replace(/^https:\/\//, '').replace(/\/$/, '') : null;
}

const appStoreIdFromEnv = process.env.EXPO_PUBLIC_APP_STORE_ID?.trim() ?? '';

/**
 * Store pages, for "Rate SameDay" in Settings.
 *
 * - appStoreId: the numeric Apple ID of the app (App Store Connect → App
 *   Information). Empty until known; the row is then hidden on iPhone. Can
 *   also be set per build with EXPO_PUBLIC_APP_STORE_ID.
 * - androidPackage: the same as `android.package` in app.json.
 */
export const STORE = {
  appStoreId: /^\d{6,12}$/.test(appStoreIdFromEnv) ? appStoreIdFromEnv : (null as string | null),
  androidPackage: 'app.sameday.mobile',
};
