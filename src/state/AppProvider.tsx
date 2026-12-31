import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { COMMERCE } from '@/config/commerce';
import { LEGAL } from '@/config/legal';
import { loadTermsAcceptance, saveTermsAcceptance, type TermsAcceptance } from '@/services/terms';
import { devWarn } from '@/utils/log';
import Constants from 'expo-constants';
import { accessState, mergeAccess, touchAccess, type AccessRecord, type AccessState, type Entitlement } from '@/domain/access';
import type { OpenedBackup } from '@/domain/backup';
import { loadAccess, saveAccess } from '@/services/access';
import { finishPendingTransactions, storeEntitlements } from '@/services/store/subscription';
import { finishInterruptedRestore, replaceDataSafely, restoreCopyKey, setRecoveryCode, shareBackup } from '@/services/backup';
import { feedbackDelta, queueFeedback } from '@/services/feedback';
import { createDemoData, createEmptyData } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import type { Answer, AppData, Entry, FamilyMember, Highlight, Locale, QuestionFeedback, Settings, SpecialDay } from '@/domain/types';
import { hasMemories, withoutMember, isGuest } from '@/domain/family';
import { createTranslator, deviceCountry, deviceLocale, type Translate } from '@/i18n';
import { loadProfile, PROFILE_STORAGE, saveProfile, type Profile } from '@/services/profile';
import { createRepository } from '@/services/repositories';
import { clearAppBadge, nextBackupReminder, syncReminders } from '@/services/reminders';
import { freeDayFor, mergeNoteLog, notificationKinds, planNotes, type NoteText } from '@/domain/notificationPlan';
import { wipeDeviceExtras } from '@/services/wipe';
import { setTextLocale } from '@/components/ui/AppText';
import { createId } from '@/utils/random';
import { wait, withRetry } from '@/utils/retry';
import { dateLocaleTag, todayISO, toISODate } from '@/utils/date';
import { answerStamp, highlightStamp } from '@/domain/age';

export type AppError = 'loadFailed' | 'saveFailed';

interface AppContextValue {
  ready: boolean;
  /** The stored data could not be opened: show `RecoverScreen` and write nothing. */
  loadFailed: boolean;
  data: AppData;
  locale: Locale;
  /** Intl tag for dates: language + chosen country (e.g. nl-BE). */
  dateLocale: string;
  t: Translate;
  /** Last storage problem, shown as a calm message; cleared with dismissError. */
  error: AppError | null;
  dismissError(): void;
  /** `test`: separate fictional profile (staging builds); `main`: the family's own data. */
  profile: Profile;
  /** Accepted terms on this device; undefined while loading. */
  terms: TermsAcceptance | null | undefined;
  /** Beta, trial, subscription or expired. Always 'freeBeta' while payments are off. */
  access: AccessState;
  /** True until the store has answered once (only when payments are on). */
  accessLoading: boolean;
  actions: {
    /** Encrypt everything into a backup file and open the share sheet. */
    createBackup(code: string, dialogTitle: string): Promise<void>;
    /** Replace the data on this device with an opened backup (safe: rolls back on failure). */
    restoreBackup(backup: OpenedBackup, code: string): Promise<void>;
    /** Hide the "no backup for a while" card for 30 days. */
    snoozeBackupNudge(): void;
    /** "Ik ga akkoord en ga verder": stores the current terms version and today's date. */
    acceptTerms(): void;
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
    /** Pick another question for a day (null: back to the suggested one). */
    chooseQuestion(date: string, questionId: string | null): void;
    /** Heart an answer (entryId + memberId) or a highlight (date + memberId). */
    toggleFavorite(target: { entryId: string; memberId: string } | { date: string; memberId: string }): void;
    /** Change or add a member's answer in an earlier evening (age at that date is kept). */
    setAnswer(entryId: string, memberId: string, text: string): void;
    /** Add an evening afterwards (forgotten answers), never replacing an existing one. */
    addEntry(entry: Entry): void;
    setFeedback(entryId: string, feedback: QuestionFeedback | undefined): void;
    saveSpecialDays(days: SpecialDay[]): void;
    /** Bring an archived member back to the table. */
    restoreMember(id: string): void;
    /** Delete a member with all their answers and highlights from this device. */
    deleteMemberForever(id: string): void;
    resetAll(): void;
    /** Ask the store again for the subscription status; `restore` runs "Restore purchases" first. */
    refreshSubscription(restore?: boolean): Promise<Entitlement | null>;
    /** Read the stored data again (after a cloud copy changed it). */
    reload(): Promise<void>;
    /** Try again to open the stored data (see `loadFailed`). */
    retryLoad(): void;
    /** Start with an empty app; the data that cannot be opened stays aside on this phone. */
    startAgain(): Promise<void>;
    /** Switch between the family's own data and the fictional test profile. */
    setProfile(profile: Profile): Promise<void>;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  // Which data the app shows: known after one read at start-up.
  const [profile, setProfileState] = useState<Profile | null>(null);
  useEffect(() => {
    void loadProfile().then(setProfileState, () => setProfileState('main'));
  }, []);
  const repo = useMemo(() => createRepository(profile ?? 'main'), [profile]);
  const [ready, setReady] = useState(false);
  const [terms, setTerms] = useState<TermsAcceptance | null | undefined>(undefined);
  useEffect(() => {
    void loadTermsAcceptance().then(setTerms);
  }, []);
  // First start: language and country suggested from the device settings.
  const [data, setData] = useState<AppData>(() => createEmptyData(deviceLocale(), deviceCountry()));
  const [error, setError] = useState<AppError | null>(null);
  // Trial bookkeeping (nothing is recorded while payments are off).
  const [accessRecord, setAccessRecord] = useState<AccessRecord>({});
  const accessRef = useRef(accessRecord);
  useEffect(() => {
    void loadAccess().then((stored) => {
      const next = touchAccess(stored, new Date());
      accessRef.current = next;
      setAccessRecord(next);
      if (next !== stored) void saveAccess(next).catch((err) => devWarn('Could not store access record', err));
    });
  }, []);
  // Latest state for actions, so they never act on a stale closure.
  const dataRef = useRef(data);

  /**
   * The stored data could not be opened. Nothing is written then: the screens
   * stay behind `RecoverScreen` until it opens, a backup is restored or the
   * family chooses to start again.
   */
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  /** True once `dataRef` holds what is stored, so it may be written back as a whole. */
  const loaded = useRef(false);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    const copyKey = restoreCopyKey(PROFILE_STORAGE[profile].data);
    const load = async () => {
      // A restore that stopped halfway is finished or undone first.
      if (repo.kind === 'local') await finishInterruptedRestore(repo, copyKey).catch(() => 'none');
      return repo.load();
    };
    loaded.current = false;
    // The phone's storage can be briefly unavailable: try a few times before saying so.
    withRetry(load)
      .then((stored) => {
        if (!alive) return;
        loaded.current = true;
        setLoadFailed(false);
        if (!stored) return;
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
          task.catch((err) => devWarn('Could not store migrated data', err));
        }
      })
      .catch((err) => {
        devWarn('Could not load data', err);
        if (!alive) return;
        loaded.current = false;
        setLoadFailed(true);
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [repo, profile, loadAttempt]);

  /**
   * Save, and when that fails try once more with everything the app holds, so
   * one bad moment of the phone's storage never costs an answer. Still not
   * stored? Then the family is told, and the next save tries everything again.
   */
  const unsaved = useRef(false);
  const persist = useCallback(
    (task: Promise<void>) => {
      const saveAll = async () => {
        await wait(400);
        if (!loaded.current) return;
        await repo.replaceAll(dataRef.current);
        unsaved.current = false;
      };
      task
        .then(() => (unsaved.current && repo.kind === 'local' ? saveAll() : undefined))
        .catch((err) => {
          if (repo.kind !== 'local') throw err;
          unsaved.current = true;
          return saveAll();
        })
        .catch((err) => {
          devWarn('Could not save data', err);
          setError('saveFailed');
        });
    },
    [repo],
  );

  const commit = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const actions = useMemo<Omit<AppContextValue['actions'], 'refreshSubscription'>>(
    () => ({
      async createBackup(code, dialogTitle) {
        const now = new Date();
        await shareBackup(
          {
            data: dataRef.current,
            access: accessRef.current,
            appVersion: Constants.expoConfig?.version ?? '1.0.0',
            now,
            date: todayISO(),
          },
          code,
          dialogTitle,
        );
        // The share sheet closed: remember the moment (the file itself is the family's).
        const cur = dataRef.current;
        const settings = { ...cur.settings, lastBackupAt: now.toISOString() };
        delete settings.backupNudgeAfter;
        commit({ ...cur, settings });
        persist(repo.saveSettings(cur.family?.id ?? null, settings));
      },
      async restoreBackup(backup, code) {
        const settings = { ...backup.data.settings, lastBackupAt: backup.createdAt || backup.data.settings.lastBackupAt };
        if (!settings.lastBackupAt) delete settings.lastBackupAt;
        // Notes already sent on this phone are never sent again after a restore.
        const noteLog = mergeNoteLog(dataRef.current.settings.noteLog, settings.noteLog);
        if (noteLog) settings.noteLog = noteLog;
        const next: AppData = { ...backup.data, settings };
        await replaceDataSafely(repo, next, restoreCopyKey(PROFILE_STORAGE[profile ?? 'main'].data));
        loaded.current = true;
        setLoadFailed(false);
        commit(next);
        setError(null);
        // Later backups on this phone use the same code the family already keeps.
        await setRecoveryCode(code).catch((err) => devWarn('Could not keep the recovery code', err));
        // The earliest trial start wins: a backup never restarts or extends a trial.
        const merged = mergeAccess(accessRef.current, backup.access);
        accessRef.current = merged;
        setAccessRecord(merged);
        await saveAccess(merged).catch((err) => devWarn('Could not store access record', err));
      },
      snoozeBackupNudge() {
        const cur = dataRef.current;
        const until = new Date();
        until.setDate(until.getDate() + 30);
        const settings = { ...cur.settings, backupNudgeAfter: toISODate(until) };
        commit({ ...cur, settings });
        persist(repo.saveSettings(cur.family?.id ?? null, settings));
      },
      acceptTerms() {
        const acceptance = { version: LEGAL.version, date: todayISO() };
        setTerms(acceptance);
        void saveTermsAcceptance(acceptance).catch((err) => devWarn('Could not store terms acceptance', err));
      },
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
        // Members with memories are archived, never deleted: their answers and
        // highlights stay readable. Members without any memories are removed.
        const members = hasMemories(cur, id)
          ? cur.family.members.map((m) => (m.id === id ? { ...m, archived: true } : m))
          : cur.family.members.filter((m) => m.id !== id);
        const family = { ...cur.family, members };
        commit({ ...cur, family });
        persist(repo.saveFamily(family));
      },
      restoreMember(id) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const members = cur.family.members.map((m) => {
          if (m.id !== id) return m;
          const { archived: _archived, ...rest } = m;
          return rest;
        });
        const family = { ...cur.family, members };
        commit({ ...cur, family });
        persist(repo.saveFamily(family));
      },
      deleteMemberForever(id) {
        const next = withoutMember(dataRef.current, id);
        commit(next);
        persist(repo.replaceAll(next));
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
          // A favourite stays a favourite, and the age on that day never changes.
          return [
            {
              date,
              memberId: m.id,
              text,
              ...(existing && (existing.ageAtHighlight !== undefined || existing.groupAtHighlight)
                ? {
                    ...(existing.ageAtHighlight !== undefined ? { ageAtHighlight: existing.ageAtHighlight } : null),
                    ...(existing.groupAtHighlight ? { groupAtHighlight: existing.groupAtHighlight } : null),
                  }
                : highlightStamp(m, date)),
              ...(locale ? { locale } : null),
              ...(existing?.favorite ? { favorite: true } : null),
            },
          ];
        });
        const highlights = [...cur.highlights.filter((h) => h.date !== date), ...day];
        commit({ ...cur, highlights });
        persist(repo.saveHighlights(cur.family.id, date, day));
      },
      chooseQuestion(date, questionId) {
        const cur = dataRef.current;
        const questionOverrides = { ...cur.questionOverrides };
        if (questionId) questionOverrides[date] = questionId;
        else delete questionOverrides[date];
        // Keep only recent choices: older days are answered (or passed) already.
        for (const d of Object.keys(questionOverrides)) if (d < date) delete questionOverrides[d];
        const next = { ...cur, questionOverrides };
        commit(next);
        if (cur.family) persist(repo.saveMeta(cur.family.id, { specialDays: next.specialDays, questionOverrides }));
      },
      toggleFavorite(target) {
        const cur = dataRef.current;
        if (!cur.family) return;
        if ('entryId' in target) {
          const entry = cur.entries.find((e) => e.id === target.entryId);
          if (!entry) return;
          const answers = entry.answers.map((a) => (a.memberId === target.memberId ? { ...a, favorite: !a.favorite } : a));
          const next: Entry = { ...entry, answers };
          commit({ ...cur, entries: cur.entries.map((e) => (e.id === entry.id ? next : e)) });
          persist(repo.saveEntry(cur.family.id, next));
        } else {
          const highlights = cur.highlights.map((h) =>
            h.date === target.date && h.memberId === target.memberId ? { ...h, favorite: !h.favorite } : h,
          );
          commit({ ...cur, highlights });
          persist(
            repo.saveHighlights(cur.family.id, target.date, highlights.filter((h) => h.date === target.date)),
          );
        }
      },
      setAnswer(entryId, memberId, text) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const entry = cur.entries.find((e) => e.id === entryId);
        const member = cur.family.members.find((m) => m.id === memberId);
        const guest = isGuest(entry, memberId);
        if (!entry || (!member && !guest)) return;
        const existing = entry.answers.find((a) => a.memberId === memberId);
        // The age at the time of the evening never changes, even when edited later.
        // Visitors get no age or category.
        const answer: Answer = {
          ...(existing ?? { memberId, ...(member ? answerStamp(member, entry.date) : null) }),
          answer: text.trim() || undefined,
        };
        const speakingOrder = entry.speakingOrder.includes(memberId) ? entry.speakingOrder : [...entry.speakingOrder, memberId];
        const next: Entry = {
          ...entry,
          speakingOrder,
          answers: existing ? entry.answers.map((a) => (a.memberId === memberId ? answer : a)) : [...entry.answers, answer],
        };
        commit({ ...cur, entries: cur.entries.map((e) => (e.id === entryId ? next : e)) });
        persist(repo.saveEntry(cur.family.id, next));
      },
      addEntry(entry) {
        const cur = dataRef.current;
        if (!cur.family || cur.entries.some((e) => e.id === entry.id || e.date === entry.date)) return;
        const stamped: Entry = { ...entry, locale: entry.locale ?? cur.settings.locale };
        commit({ ...cur, entries: [...cur.entries, stamped] });
        persist(repo.saveEntry(cur.family.id, stamped));
      },
      setFeedback(entryId, feedback) {
        const cur = dataRef.current;
        if (!cur.family) return;
        const entry = cur.entries.find((e) => e.id === entryId);
        if (!entry) return;
        const next: Entry = { ...entry };
        // Anonymous totals per question only (see services/feedback.ts).
        void queueFeedback(entry.questionId, feedbackDelta(entry.feedback, feedback), cur.settings.shareFeedback === true);
        if (feedback) next.feedback = feedback;
        else delete next.feedback;
        commit({ ...cur, entries: cur.entries.map((e) => (e.id === entryId ? next : e)) });
        persist(repo.saveEntry(cur.family.id, next));
      },
      saveSpecialDays(specialDays) {
        const cur = dataRef.current;
        commit({ ...cur, specialDays });
        if (cur.family) persist(repo.saveMeta(cur.family.id, { specialDays, questionOverrides: cur.questionOverrides }));
      },
      async reload() {
        try {
          const stored = await repo.load();
          if (stored) commit(migrateData(stored).data);
        } catch (err) {
          devWarn('Could not reload data', err);
          setError('loadFailed');
        }
      },
      retryLoad() {
        setReady(false);
        setLoadAttempt((n) => n + 1);
      },
      async startAgain() {
        await repo.setAside?.();
        commit(createEmptyData(deviceLocale(), deviceCountry()));
        loaded.current = true;
        setLoadFailed(false);
      },
      async setProfile(next) {
        await saveProfile(next);
        loaded.current = false;
        // Start from an empty state: never show the other profile's data.
        const empty = createEmptyData(deviceLocale(), deviceCountry());
        commit(empty);
        setError(null);
        setReady(false);
        setProfileState(next);
      },
      resetAll() {
        const { locale, country, traditions } = dataRef.current.settings;
        const next = createEmptyData(locale, country, traditions);
        commit(next);
        setTerms(null);
        accessRef.current = {};
        setAccessRecord({});
        repo
          .clear()
          .then(wipeDeviceExtras)
          .catch((err) => {
            devWarn('Could not delete data', err);
            setError('saveFailed');
          });
      },
    }),
    [commit, persist, repo, profile],
  );

  const { locale, country } = data.settings;
  const t = useMemo(() => {
    setTextLocale(locale);
    return createTranslator(locale);
  }, [locale]);
  const dateLocale = dateLocaleTag(locale, country);
  const dismissError = useCallback(() => setError(null), []);
  const [foreground, setForeground] = useState(todayISO());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForeground(`${todayISO()} ${Date.now()}`);
    });
    return () => sub.remove();
  }, []);
  // Subscription status from the App Store or Google Play (never from a backup), checked at
  // start and whenever the app comes back to the foreground. Nothing happens while payments are off.
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [accessLoading, setAccessLoading] = useState(COMMERCE.enabled);
  useEffect(() => {
    if (!COMMERCE.enabled) return;
    let alive = true;
    void storeEntitlements.current().then((e) => {
      if (!alive) return;
      setEntitlement(e);
      setAccessLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [foreground]);
  useEffect(() => {
    if (COMMERCE.enabled) void finishPendingTransactions();
  }, [foreground]);
  const refreshSubscription = useCallback(async (restore = false) => {
    const e = restore ? await storeEntitlements.restore() : await storeEntitlements.current();
    setEntitlement(e);
    setAccessLoading(false);
    return e;
  }, []);
  const allActions = useMemo(() => ({ ...actions, refreshSubscription }), [actions, refreshSubscription]);
  const access = useMemo(() => accessState(accessRecord, entitlement, new Date()), [accessRecord, entitlement]);
  // Keep the local notifications in step with the family (never asks for permission).
  // Planned again shortly after anything changes, when the app comes to the
  // foreground (a new day) and once tonight's question has been started, so
  // tonight's reminder is dropped. See src/domain/notificationPlan.ts.
  // Without a subscription only the free first conversation can be started: nothing is
  // planned once a family has had it (no notes that lead to the subscription screen).
  const firstFree = data.entries.length === 0 && data.highlights.length === 0;
  const accessUntil = access.kind === 'expired' && !firstFree ? 'none' : access.kind === 'trial' ? access.endsAt : '';
  const { updateSettings } = actions;
  useEffect(() => {
    // Wait for the store: until it answers a subscriber looks like "no subscription",
    // and that would wipe the planned reminders.
    // Nothing is known when the data could not be opened: leave the planned reminders alone.
    if (!ready || loadFailed || accessLoading) return;
    const timer = setTimeout(() => {
      const now = new Date();
      const { notes, log } = planNotes(data, {
        now,
        startedToday: data.entries.some((e) => e.date === todayISO()),
        until: accessUntil === 'none' ? 'none' : accessUntil ? new Date(accessUntil) : null,
      });
      const text = (x: NoteText) => {
        const params = { ...x.params };
        for (const [k, key] of Object.entries(x.keyParams ?? {})) params[k] = t.dynamic(key);
        return t.dynamic(x.key, params);
      };
      const s = data.settings;
      const badgeOn = notificationKinds(s.notifyKinds).badge;
      const backupAt =
        data.onboarded && s.backupReminderSince ? nextBackupReminder(s.lastBackupAt, s.backupReminderSince, s.reminderTime, now) : null;
      void syncReminders({
        backup: backupAt ? { at: freeDayFor(backupAt, notes), title: t('backup.reminderTitle'), body: t('backup.reminderBody') } : null,
        // Every conversation note brings a "1" on the app icon (never more), unless switched off.
        reminders: notes.map((n) => ({ at: n.at, title: text(n.title), body: text(n.body), badge: badgeOn ? 1 : undefined })),
        channelName: t('notifications.channel'),
      });
      if (JSON.stringify(log) !== JSON.stringify(s.noteLog ?? {})) updateSettings({ noteLog: log });
    }, 1200);
    return () => clearTimeout(timer);
  }, [ready, loadFailed, accessLoading, data, t, accessUntil, foreground, updateSettings]);
  // The badge goes as soon as today's question has been started, or when badges or notifications are off.
  const startedToday = data.entries.some((e) => e.date === todayISO());
  const badgeWanted = data.settings.notifications && notificationKinds(data.settings.notifyKinds).badge;
  useEffect(() => {
    if (ready && !loadFailed && (startedToday || !badgeWanted)) void clearAppBadge();
  }, [ready, loadFailed, startedToday, badgeWanted, foreground]);
  const value = useMemo(
    () => ({ ready, loadFailed, data, locale, dateLocale, t, error, dismissError, profile: profile ?? 'main', terms, access, accessLoading, actions: allActions }),
    [ready, loadFailed, data, locale, dateLocale, t, error, dismissError, profile, terms, access, accessLoading, allActions],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export const useT = () => useApp().t;
