import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { clearAccess } from '@/services/access';
import { clearEntitlementCache } from '@/services/store/subscription';
import { clearRecoveryCode } from '@/services/backup/recoveryCode';
import { clearFeedbackOutbox } from '@/services/feedback';
import { clearTermsAcceptance } from '@/services/terms';

/** AsyncStorage keys outside the main data that can hold family content. */
const EXTRA_PREFIXES = ['sameday:drafts:'];
/** Copies kept aside while a backup is restored (see services/backup). */
const isRestoreCopy = (key: string) => /:before-restore(:part:|$)/.test(key);

/** Export files are written to the cache folder as sameday-<date>.json / .txt. */
export const isExportFile = (name: string) => /^sameday-\d{4}-\d{2}-\d{2}\.(json|txt)$/.test(name);

/** Backup files are written to the cache folder before they are shared. */
export const isBackupFile = (name: string) => /^sameday-backup-\d{4}-\d{2}-\d{2}\.sameday$/.test(name);

/** Share-card images from react-native-view-shot (cache folder, only the question). */
export const isShareImage = (name: string) => /^ReactNative-snapshot-image.*\.(png|jpg)$/.test(name);

/**
 * Part of "delete all data": removes what lives next to the main data on this
 * device — unsaved answer drafts, unsent question thumbs, the accepted terms version, the backup
 * recovery code, the trial record, copies kept during a restore, and export or backup
 * files and share-card images that are still in the cache folder. The main data itself is cleared by the repository.
 */
export async function wipeDeviceExtras(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[]);
  const extra = keys.filter((k) => EXTRA_PREFIXES.some((p) => k.startsWith(p)) || isRestoreCopy(k));
  if (extra.length) await AsyncStorage.multiRemove(extra).catch(() => undefined);
  await clearFeedbackOutbox().catch(() => undefined);
  await clearTermsAcceptance().catch(() => undefined);
  await clearRecoveryCode().catch(() => undefined);
  await clearAccess().catch(() => undefined);
  await clearEntitlementCache();
  await deleteExportFiles();
}

export async function deleteExportFiles(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    for (const item of new Directory(Paths.cache).list()) {
      if (item instanceof File && (isExportFile(item.name) || isBackupFile(item.name) || isShareImage(item.name))) item.delete();
    }
  } catch {
    // Nothing to clean, or the cache folder cannot be read: the OS clears it in time.
  }
}
