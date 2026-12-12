import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getDataCipher } from '@/services/storage/dataCipher';

export const DRAFTS_PREFIX = 'sameday:drafts:';
const key = (scope: string) => `${DRAFTS_PREFIX}${scope}`;

/**
 * Text that is being typed, saved on the device in between, so nothing is lost
 * when the app is closed halfway through an evening. Cleared once saved for real.
 * Drafts are answers too, so they are encrypted like the family's data.
 */
export function usePersistentDrafts(scope: string) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key(scope))
      .then(async (raw) => {
        if (!alive || !raw) return;
        const stored = JSON.parse(await getDataCipher().decode(raw)) as Record<string, string>;
        if (!alive) return;
        // Typed text wins over what was restored.
        setDrafts((d) => ({ ...stored, ...d }));
      })
      .catch(() => undefined)
      .finally(() => {
        loaded.current = true;
      });
    return () => {
      alive = false;
    };
  }, [scope]);

  useEffect(() => {
    if (!loaded.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const filled = Object.fromEntries(Object.entries(drafts).filter(([, v]) => v.trim()));
      const task = Object.keys(filled).length
        ? getDataCipher()
            .encode(JSON.stringify(filled))
            .then((stored) => AsyncStorage.setItem(key(scope), stored))
        : AsyncStorage.removeItem(key(scope));
      task.catch(() => undefined);
    }, 400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [drafts, scope]);

  const setDraft = useCallback((id: string, text: string) => setDrafts((d) => ({ ...d, [id]: text })), []);
  const clearDraft = useCallback((id: string) => setDrafts((d) => ({ ...d, [id]: '' })), []);
  return { drafts, setDraft, clearDraft };
}
