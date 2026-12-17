import { Platform } from 'react-native';
import { devWarn } from '@/utils/log';
import { pickSpeechLocale } from '@/utils/speechText';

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

/**
 * Whether this phone can recognise speech on the device itself. Never asks for
 * a permission. Whether the family's language is installed is only known when
 * listening starts; then the phone is asked to fetch it (downloadSpeechLanguage).
 */
export async function speechAvailable(): Promise<boolean> {
  const mod = speechModule();
  if (!mod) return false;
  try {
    const m = mod.ExpoSpeechRecognitionModule;
    return m.supportsOnDeviceRecognition() && m.isRecognitionAvailable();
  } catch (err) {
    devWarn('Could not check speech recognition', err);
    return false;
  }
}

/** Whether the microphone may already be used (never asks). */
export async function hasSpeechPermission(): Promise<boolean> {
  try {
    return !!(await speechModule()?.ExpoSpeechRecognitionModule.getPermissionsAsync())?.granted;
  } catch {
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

/**
 * The language tag to listen in (see pickSpeechLocale). Asks the phone which
 * languages it has; on Android that is Google's on-device service.
 */
export async function speechLocale(wanted: string, fallback: string): Promise<string> {
  const mod = speechModule();
  let installed: string[] = [];
  let supported: string[] = [];
  if (mod) {
    try {
      const r = await mod.ExpoSpeechRecognitionModule.getSupportedLocales(
        Platform.OS === 'android' ? { androidRecognitionServicePackage: 'com.google.android.as' } : {},
      );
      installed = r.installedLocales ?? [];
      supported = r.locales ?? [];
    } catch (err) {
      devWarn('Could not list speech languages', err);
    }
  }
  return pickSpeechLocale(wanted, fallback, installed, supported);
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

/**
 * Android 13+: asks the phone to put this language's on-device speech model on
 * the phone (Google's own download; SameDay downloads nothing itself).
 * Returns 'ready' when it is there now, 'pending' when the phone is fetching it
 * or showed its own download screen, and null where this is not possible.
 */
export async function downloadSpeechLanguage(lang: string): Promise<'ready' | 'pending' | null> {
  const mod = speechModule();
  if (!mod || Platform.OS !== 'android' || Number(Platform.Version) < 33) return null;
  try {
    const { status } = await mod.ExpoSpeechRecognitionModule.androidTriggerOfflineModelDownload({ locale: lang });
    return status === 'download_success' ? 'ready' : 'pending';
  } catch (err) {
    devWarn('Could not fetch the speech language', err);
    return null;
  }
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
