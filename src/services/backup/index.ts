import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { getRandomBytesAsync } from 'expo-crypto';
import { Platform } from 'react-native';
import type { AccessRecord } from '@/domain/access';
import { BACKUP_MIME, backupFileName, createBackupFile } from '@/domain/backup';
import type { AppData } from '@/domain/types';
import { shareTextFile } from '@/services/exportFile';
import { isBackupFile } from '@/services/wipe';
import { devWarn } from '@/utils/log';

export { clearRecoveryCode, getOrCreateRecoveryCode, getRecoveryCode, setRecoveryCode } from './recoveryCode';
export { finishInterruptedRestore, replaceDataSafely, restoreCopyKey } from './safeReplace';

/** A file larger than this is certainly not a SameDay backup. */
const MAX_FILE_BYTES = 48 * 1024 * 1024;

/** Encrypt and hand the backup to the share sheet (Files, Drive, OneDrive, AirDrop…). */
export async function shareBackup(
  input: { data: AppData; access?: AccessRecord; appVersion: string; now: Date; date: string },
  code: string,
  dialogTitle: string,
): Promise<void> {
  const text = await createBackupFile(input, code, getRandomBytesAsync);
  removeOldBackupFiles();
  await shareTextFile(backupFileName(input.date), text, BACKUP_MIME, dialogTitle);
}

export class PickError extends Error {
  readonly reason: 'tooLarge' | 'unreadable';
  constructor(reason: 'tooLarge' | 'unreadable') {
    super(reason);
    this.reason = reason;
  }
}

/** Let the family choose a backup file. Returns its text, or null when cancelled. */
export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false });
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  if (asset.size && asset.size > MAX_FILE_BYTES) throw new PickError('tooLarge');
  try {
    if (Platform.OS === 'web') {
      if (!asset.file) throw new Error('no file');
      return await asset.file.text();
    }
    const file = new File(asset.uri);
    try {
      return await file.text();
    } finally {
      // The picker made a copy in the cache folder: remove it straight away.
      try {
        if (file.exists) file.delete();
      } catch {
        // The operating system clears the cache folder in time.
      }
    }
  } catch (err) {
    devWarn('Could not read the chosen file', err);
    throw new PickError('unreadable');
  }
}

/** Earlier backup files left in the cache folder (each is written there before sharing). */
function removeOldBackupFiles() {
  if (Platform.OS === 'web') return;
  try {
    for (const item of new Directory(Paths.cache).list()) {
      if (item instanceof File && isBackupFile(item.name)) item.delete();
    }
  } catch {
    // Nothing to clean, or the cache folder cannot be read.
  }
}
