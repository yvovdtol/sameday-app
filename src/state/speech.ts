import { useCallback, useEffect, useRef, useState } from 'react';
import {
  abortListening,
  requestSpeechPermission,
  speechAvailable,
  speechModule,
  startListening,
  stopListening,
} from '@/services/speech';
import { joinSpoken } from '@/utils/speechText';

export type SpeechStatus = 'idle' | 'listening' | 'denied' | 'failed';

/**
 * Tap to Speak for one text field. The text appears in the field while
 * speaking and can be edited afterwards; no sound is kept.
 *
 * `lang` is a language tag such as nl-NL. `text` / `setText` are the field's
 * value. Returns `available: false` wherever on-device recognition is missing.
 */
export function useSpeechInput(lang: string, text: string, setText: (v: string) => void) {
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState<SpeechStatus>('idle');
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
    void speechAvailable(lang).then((ok) => alive && setAvailable(ok));
    return () => {
      alive = false;
    };
  }, [lang]);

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
        if (e.error === 'not-allowed') return setStatus('denied');
        // Language not installed or no on-device service: hide the button.
        if (e.error === 'language-not-supported' || e.error === 'service-not-allowed') setAvailable(false);
        setStatus('failed');
      }),
    ];
    return () => {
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
    setStatus('listening');
    try {
      startListening(lang);
    } catch {
      setStatus('failed');
    }
  }, [status, lang]);

  /** Stop without keeping the half-heard text (e.g. when the turn passes on). */
  const cancel = useCallback(() => {
    if (status === 'listening') abortListening();
    setStatus('idle');
  }, [status]);

  return { available, status, toggle, cancel };
}
