import { Platform, Share } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Hand a file to the operating system's share sheet (save to Files, mail it
 * to yourself, AirDrop…). The file is written to the cache folder first; on
 * the web it is downloaded directly. Nothing is uploaded by SameDay itself.
 */
export async function shareTextFile(name: string, content: string, mimeType: string, dialogTitle: string) {
  if (Platform.OS === 'web') {
    const doc = (globalThis as { document?: Document }).document;
    if (!doc) throw new Error('no document');
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const a = doc.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType, dialogTitle });
  } else {
    await Share.share({ message: content });
  }
}
