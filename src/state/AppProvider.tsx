import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createDemoData, createEmptyData } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import type { AppData, Entry, FamilyMember, Highlight, Locale, Settings } from '@/domain/types';
import { createTranslator, deviceCountry, deviceLocale, type Translate } from '@/i18n';
import { createRepository } from '@/services/repositories';
import { createId } from '@/utils/random';
import { ageOn, dateLocaleTag, todayISO } from '@/utils/date';

export type AppError = 'loadFailed' | 'saveFailed';

interface AppContextValue {
  ready: boolean;
  data: AppData;
  locale: Locale;
  /** Intl tag for dates: language + chosen country (e.g. nl-BE). */
  dateLocale: string;
  t: Translate;
  /** Last storage problem, shown as a calm message; cleared with dismissError. */
  error: AppError | null;
  dismissError(): void;
  actions: {
    startOnboarding(): void;
    setFamilyName(name: string): void;
    upsertMember(member: FamilyMember): void;
    removeMember(id: string): void;
    completeOnboarding(): void;
    loadDemo(): void;
    updateSettings(patch: Partial<Settings>): void;
    saveEntry(entry: Entry): void;
    /** Save the highlights of one day: memberId → text (empty removes it). */
    saveHighlights(date: string, texts: Record<string, string>): void;
    resetAll(): void;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const repo = useMemo(() => createRepository(), []);
  const [ready, setReady] = useState(false);
  // First start: language and country suggested from the device settings.
  const [data, setData] = useState<AppData>(() => createEmptyData(deviceLocale(), deviceCountry()));
  const [error, setError] = useState<AppError | null>(null);
  // Latest state for actions, so they never act on a stale closure.
  const dataRef = useRef(data);

  useEffect(() => {
    let alive = true;
    repo
      .load()
      .then((stored) => {
        if (!alive || !stored) return;
        const { data: current, changed } = migrateData(stored);
        dataRef.current = current;
        setData(current);
        // Store the upgraded data once. Answers keep their text; highlights
        // that were inside answers are copied to their own list first.
        if (changed) {
          const familyId = current.family?.id;
          const days = [...new Set(current.highlights.map((h) => h.date))];
          const task =
            repo.kind === 'local'
              ? repo.replaceAll(current)
              : repo
                  .saveSettings(familyId ?? null, current.settings)
                  .then(() => current.family && repo.saveFamily(current.family))
                  .then(() =>
                    familyId
                      ? Promise.all(
                          days.map((d) => repo.saveHighlights(familyId, d, current.highlights.filter((h) => h.date === d))),
                        )
                      : undefined,
                  );
          task.catch((err) => console.warn('[SameDay] Could not store migrated data', err));
        }
      })
      .catch((err) => {
        console.warn('[SameDay] Could not load data', err);
        if (alive) setError('loadFailed');
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [repo]);

  const persist = useCallback((task: Promise<void>) => {
    task.catch((err) => {
      console.warn('[SameDay] Could not save data', err);
      setError('saveFailed');
    });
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
          ...createEmptyData(cur.settings.locale, cur.settings.country, cur.settings.traditions),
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
        const next = createDemoData(dataRef.current.settings);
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
        // Remember the language the answers were written in; keep it when an
        // evening is continued later in another language.
        const existing = cur.entries.find((e) => e.id === entry.id);
        const stamped: Entry = { ...entry, locale: entry.locale ?? existing?.locale ?? cur.settings.locale };
        const entries = [...cur.entries.filter((e) => e.id !== entry.id), stamped];
        commit({ ...cur, entries });
        persist(repo.saveEntry(cur.family.id, stamped));
      },
      saveHighlights(date, texts) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const day: Highlight[] = cur.family.members.flatMap((m) => {
          const text = texts[m.id]?.trim();
          if (!text) return [];
          const existing = cur.highlights.find((h) => h.date === date && h.memberId === m.id);
          // Unchanged text keeps its original language.
          const locale = existing && existing.text === text ? existing.locale : cur.settings.locale;
          return [{ date, memberId: m.id, text, ageAtHighlight: ageOn(m.birthDate, date), ...(locale ? { locale } : null) }];
        });
        const highlights = [...cur.highlights.filter((h) => h.date !== date), ...day];
        commit({ ...cur, highlights });
        persist(repo.saveHighlights(cur.family.id, date, day));
      },
      resetAll() {
        const { locale, country, traditions } = dataRef.current.settings;
        const next = createEmptyData(locale, country, traditions);
        commit(next);
        persist(repo.clear());
      },
    }),
    [commit, persist, repo],
  );

  const { locale, country } = data.settings;
  const t = useMemo(() => createTranslator(locale), [locale]);
  const dateLocale = dateLocaleTag(locale, country);
  const dismissError = useCallback(() => setError(null), []);
  const value = useMemo(
    () => ({ ready, data, locale, dateLocale, t, error, dismissError, actions }),
    [ready, data, locale, dateLocale, t, error, dismissError, actions],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export const useT = () => useApp().t;
