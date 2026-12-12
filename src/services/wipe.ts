import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { clearFeedbackOutbox } from '@/services/feedback';
import { clearTermsAcceptance } from '@/services/terms';

/** AsyncStorage keys outside the main data that can hold family content. */
const EXTRA_PREFIXES = ['sameday:drafts:'];

/** Export files are written to the cache folder as sameday-<date>.json / .txt. */
export const isExportFile = (name: string) => /^sameday-\d{4}-\d{2}-\d{2}\.(json|txt)$/.test(name);

/** Share-card images from react-native-view-shot (cache folder, only the question). */
export const isShareImage = (name: string) => /^ReactNative-snapshot-image.*\.(png|jpg)$/.test(name);

/**
 * Part of "delete all data": removes what lives next to the main data on this
 * device — unsaved answer drafts, unsent question thumbs, the accepted terms version, and export
 * files and share-card images that are still in the cache folder. The main data itself is cleared by the repository.
 */
export async function wipeDeviceExtras(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[]);
  const extra = keys.filter((k) => EXTRA_PREFIXES.some((p) => k.startsWith(p)));
  if (extra.length) await AsyncStorage.multiRemove(extra).catch(() => undefined);
  await clearFeedbackOutbox().catch(() => undefined);
  await clearTermsAcceptance().catch(() => undefined);
  await deleteExportFiles();
}

export async function deleteExportFiles(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    for (const item of new Directory(Paths.cache).list()) {
      if (item instanceof File && (isExportFile(item.name) || isShareImage(item.name))) item.delete();
    }
  } catch {
    // Nothing to clean, or the cache folder cannot be read: the OS clears it in time.
  }
}
