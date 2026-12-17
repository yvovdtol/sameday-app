import { Platform } from 'react-native';
import { devWarn } from '@/utils/log';

/**
 * Speaking an answer (Tap to Speak). Only the phone's own on-device speech
 * recognition is used: no audio leaves the phone, nothing is recorded or
 * kept, and there is never a fallback to an online service. Where on-device
 * recognition is unavailable (the web, older phones, a language that is not
 * installed) the microphone button is simply not shown.
 *
 * The native module is loaded lazily, so the web build and tests never need it.
 */
type SpeechModule = typeof import('expo-speech-recognition');

let cached: SpeechModule | null | undefined;
export function speechModule(): SpeechModule | null {
  if (cached !== undefined) return cached;
  if (Platform.OS === 'web') return (cached = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cached = require('expo-speech-recognition') as SpeechModule;
  } catch (err) {
    devWarn('Speech recognition is not part of this build', err);
    cached = null;
  }
  return cached;
}

/** Same language as the app, with the family's country (e.g. nl-BE). */
function sameLanguage(a: string, b: string) {
  return a.toLowerCase().split(/[-_]/)[0] === b.toLowerCase().split(/[-_]/)[0];
}

/**
 * Whether answers can be spoken in this language on this phone, on-device only.
 * Never asks for a permission.
 */
export async function speechAvailable(lang: string): Promise<boolean> {
  const mod = speechModule();
  if (!mod) return false;
  try {
    const m = mod.ExpoSpeechRecognitionModule;
    if (!m.supportsOnDeviceRecognition() || !m.isRecognitionAvailable()) return false;
    if (Platform.OS === 'android') {
      // Android 13+: the language must be installed for offline use. Older
      // versions cannot tell; start() then reports an error and we hide the button.
      const { installedLocales } = await m.getSupportedLocales({});
      if (installedLocales.length > 0 && !installedLocales.some((l) => sameLanguage(l, lang))) return false;
    }
    return true;
  } catch (err) {
    devWarn('Could not check speech recognition', err);
    return false;
  }
}

/** Asks for the microphone (and on iOS speech recognition) on the first tap only. */
export async function requestSpeechPermission(): Promise<boolean> {
  const mod = speechModule();
  if (!mod) return false;
  try {
    const current = await mod.ExpoSpeechRecognitionModule.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await mod.ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return asked.granted;
  } catch (err) {
    devWarn('Could not ask for the microphone', err);
    return false;
  }
}

export function startListening(lang: string) {
  const mod = speechModule();
  if (!mod) return;
  mod.ExpoSpeechRecognitionModule.start({
    lang,
    interimResults: true,
    // Keeps listening until the speaker taps again (and avoids the repeated
    // Android start beep); the text appears while speaking.
    continuous: true,
    addsPunctuation: true,
    // On-device only: never sent to an online service.
    requiresOnDeviceRecognition: true,
    // Nothing is recorded or stored (this is also the default).
    recordingOptions: { persist: false },
  });
}

export function stopListening() {
  speechModule()?.ExpoSpeechRecognitionModule.stop();
}

export function abortListening() {
  try {
    speechModule()?.ExpoSpeechRecognitionModule.abort();
  } catch {
    // Nothing was running.
  }
}
