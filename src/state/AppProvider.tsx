import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createDemoData, createEmptyData } from '@/data/demoFamily';
import type { AppData, Entry, FamilyMember, Locale, Settings } from '@/domain/types';
import { createTranslator, deviceLocale, type Translate } from '@/i18n';
import { createRepository } from '@/services/repositories';
import { createId } from '@/utils/random';
import { todayISO } from '@/utils/date';

interface AppContextValue {
  ready: boolean;
  data: AppData;
  locale: Locale;
  t: Translate;
  actions: {
    startOnboarding(): void;
    setFamilyName(name: string): void;
    upsertMember(member: FamilyMember): void;
    removeMember(id: string): void;
    completeOnboarding(): void;
    loadDemo(): void;
    updateSettings(patch: Partial<Settings>): void;
    saveEntry(entry: Entry): void;
    resetAll(): void;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const repo = useMemo(() => createRepository(), []);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(() => createEmptyData(deviceLocale()));
  // Latest state for actions, so they never act on a stale closure.
  const dataRef = useRef(data);

  useEffect(() => {
    let alive = true;
    repo
      .load()
      .then((stored) => {
        if (alive && stored) {
          dataRef.current = stored;
          setData(stored);
        }
      })
      .catch((err) => console.warn('[SameDay] Could not load data', err))
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [repo]);

  const persist = useCallback((task: Promise<void>) => {
    task.catch((err) => console.warn('[SameDay] Could not save data', err));
  }, []);

  const commit = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const actions = useMemo<AppContextValue['actions']>(
    () => ({
      startOnboarding() {
        const cur = dataRef.current;
        const next: AppData = {
          ...createEmptyData(cur.settings.locale),
          family: { id: createId(), name: '', createdAt: todayISO(), members: [] },
        };
        commit(next);
        persist(repo.replaceAll(next));
      },
      setFamilyName(name) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const family = { ...cur.family, name };
        commit({ ...cur, family });
        persist(repo.saveFamily(family));
      },
      upsertMember(member) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const exists = cur.family.members.some((m) => m.id === member.id);
        const members = exists
          ? cur.family.members.map((m) => (m.id === member.id ? member : m))
          : [...cur.family.members, member];
        const family = { ...cur.family, members };
        commit({ ...cur, family });
        persist(repo.saveFamily(family));
      },
      removeMember(id) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const family = { ...cur.family, members: cur.family.members.filter((m) => m.id !== id) };
        commit({ ...cur, family });
        persist(repo.saveFamily(family));
      },
      completeOnboarding() {
        const cur = dataRef.current;
        commit({ ...cur, onboarded: true });
        persist(repo.setOnboarded(true));
      },
      loadDemo() {
        const next = createDemoData(dataRef.current.settings.locale);
        commit(next);
        persist(repo.replaceAll(next));
      },
      updateSettings(patch) {
        const cur = dataRef.current;
        const settings = { ...cur.settings, ...patch };
        commit({ ...cur, settings });
        persist(repo.saveSettings(cur.family?.id ?? null, settings));
      },
      saveEntry(entry) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const entries = [...cur.entries.filter((e) => e.id !== entry.id), entry];
        commit({ ...cur, entries });
        persist(repo.saveEntry(cur.family.id, entry));
      },
      resetAll() {
        const next = createEmptyData(dataRef.current.settings.locale);
        commit(next);
        persist(repo.clear());
      },
    }),
    [commit, persist, repo],
  );

  const locale = data.settings.locale;
  const t = useMemo(() => createTranslator(locale), [locale]);
  const value = useMemo(() => ({ ready, data, locale, t, actions }), [ready, data, locale, t, actions]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export const useT = () => useApp().t;
