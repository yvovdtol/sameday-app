import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  abortListening,
  downloadSpeechLanguage,
  hasSpeechPermission,
  requestSpeechPermission,
  speechAvailable,
  speechLocale,
  speechModule,
  startListening,
  stopListening,
} from '@/services/speech';
import { joinSpoken } from '@/utils/speechText';

/**
 * - missing: the language is not on the phone for on-device use (yet);
 * - downloading: the phone is fetching it; ready: it arrived, tap again.
 */
export type SpeechStatus = 'idle' | 'listening' | 'denied' | 'failed' | 'missing' | 'downloading' | 'ready';

/**
 * Tap to Speak for one text field. The text appears in the field while
 * speaking and can be edited afterwards; no sound is kept.
 *
 * `lang` is the app language with the family's country (nl-BE); `fallback`
 * the language's usual tag (nl-NL), used where the phone has no model for `lang`. `text` / `setText` are the field's
 * value. Returns `available: false` wherever on-device recognition is missing.
 */
export function useSpeechInput(lang: string, fallback: string, text: string, setText: (v: string) => void) {
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState<SpeechStatus>('idle');
  /** The phone's own error code, shown small with "failed" to help testing. */
  const [code, setCode] = useState('');
  const base = useRef('');
  const finals = useRef('');
  const textRef = useRef(text);
  const setRef = useRef(setText);
  useEffect(() => {
    textRef.current = text;
    setRef.current = setText;
  });

  useEffect(() => {
    let alive = true;
    void speechAvailable().then((ok) => alive && setAvailable(ok));
    return () => {
      alive = false;
    };
  }, []);

  /** The tag actually used for listening (chosen on each start). */
  const langRef = useRef(lang);

  useEffect(() => {
    const mod = speechModule();
    if (!mod || !available) return;
    const m = mod.ExpoSpeechRecognitionModule;
    const subs = [
      m.addListener('result', (e) => {
        const spoken = e.results[0]?.transcript ?? '';
        if (e.isFinal) {
          finals.current = joinSpoken(finals.current, spoken);
          setRef.current(joinSpoken(base.current, finals.current));
        } else {
          setRef.current(joinSpoken(base.current, joinSpoken(finals.current, spoken)));
        }
      }),
      m.addListener('end', () => setStatus((s) => (s === 'listening' ? 'idle' : s))),
      m.addListener('error', (e) => {
        if (e.error === 'aborted' || e.error === 'no-speech') return setStatus('idle');
        if (e.error === 'not-allowed') {
          // iOS also says this when the language cannot be recognised on the
          // phone itself; with the permission given, that is the reason.
          void hasSpeechPermission().then((ok) => setStatus(ok ? 'missing' : 'denied'));
          return;
        }
        if (e.error === 'language-not-supported' || e.error === 'service-not-allowed') {
          // The language is not on the phone for on-device use: ask the phone
          // to fetch it. Never falls back to an online service.
          setStatus('downloading');
          void downloadSpeechLanguage(langRef.current).then((r) =>
            setStatus(r === 'ready' ? 'ready' : r === 'pending' ? 'downloading' : 'missing'),
          );
          return;
        }
        setCode(e.error);
        setStatus('failed');
      }),
    ];
    // The microphone never stays on once SameDay is out of sight; what was heard is kept.
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'background') stopListening();
    });
    return () => {
      app.remove();
      subs.forEach((s) => s.remove());
      abortListening();
    };
  }, [available]);

  const toggle = useCallback(async () => {
    if (status === 'listening') {
      stopListening();
      setStatus('idle');
      return;
    }
    // The permission is asked only now, on the first tap.
    if (!(await requestSpeechPermission())) {
      setStatus('denied');
      return;
    }
    base.current = textRef.current;
    finals.current = '';
    setCode('');
    setStatus('listening');
    try {
      langRef.current = await speechLocale(lang, fallback);
      startListening(langRef.current);
    } catch {
      setStatus('failed');
    }
  }, [status, lang, fallback]);

  /** Stop without keeping the half-heard text (e.g. when the turn passes on). */
  const cancel = useCallback(() => {
    if (status === 'listening') abortListening();
    setStatus('idle');
  }, [status]);

  return { available, status, code, toggle, cancel };
}
