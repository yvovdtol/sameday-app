import { isKnownCountry } from '@/content/countries';
import { groupForAge, normalizeMember, stampFromAge } from '@/domain/age';
import { CATALOG_VERSION, CATEGORIES, PRIVACY_VERSION, DAY_CATEGORIES, FREQUENCY_DAYS, NEW_IN_V2, NEW_IN_V3, TRADITIONS } from '@/domain/options';
import type { Answer, AppData, AvatarTone, Entry, FamilyMember, Highlight, Settings, SpecialDay } from '@/domain/types';
import { isSupportedLocale } from '@/i18n/locales';
import { cleanFlashback } from '@/domain/flashback';
import { cleanGuide } from '@/domain/guide';
import { DEFAULT_SETTINGS } from './demoFamily';

const TONES: AvatarTone[] = ['terracotta', 'ochre', 'sage', 'sky', 'rose', 'plum'];

type LegacySettings = Partial<Settings> & { region?: string };

/**
 * Bring stored data up to date with the current model. Safe to run on every
 * load (idempotent) and never drops answers:
 * - v1 `settings.region` (NL/BE/GB/US/DE/INT) becomes `settings.country`
 * - unknown languages, countries, categories or traditions fall back to defaults
 * - members keep their avatar; v1 avatar kinds are valid pictogram names
 * - entries keep their text exactly as written; `locale` stays unknown for old ones
 * - v1.1 highlights stored inside answers move to `highlights` (one per member
 *   per day; an existing separate highlight is never overwritten)
 * - v1.2 question days (`days`) follow the old frequency; the new categories
 *   (humour, dilemmas, …) are switched on once; nothing else changes
 * - v1.3 age categories: teenagers and adults keep only their category (the
 *   estimated reference date is removed), children keep their age in years;
 *   ages of 13 and up on earlier answers and highlights become the category.
 *   Every answer and highlight itself stays exactly as written.
 * - v1.4 (catalog version 3) the new category "moments of the year" is
 *   switched on once; afterwards the family's choice is kept
 * - v1.5 step-by-step explanation: families who were already using SameDay
 *   never see it automatically (they can open it in Settings); their other
 *   settings, the reminder included, stay exactly as they were
 */
export function migrateData(raw: AppData): { data: AppData; changed: boolean } {
  const before = JSON.stringify(raw);
  const s = (raw.settings ?? {}) as LegacySettings;
  const { region, ...rest } = s;

  const country = isKnownCountry(rest.country) ? rest.country : isKnownCountry(region) ? region : DEFAULT_SETTINGS.country;
  let categories = (rest.categories ?? DEFAULT_SETTINGS.categories).filter((c) => CATEGORIES.includes(c));
  // New categories are switched on once; afterwards the family's choice is kept.
  const catalogVersion = rest.catalogVersion ?? 1;
  if (catalogVersion < 2) categories = [...new Set([...categories, ...NEW_IN_V2])];
  if (catalogVersion < 3) categories = [...new Set([...categories, ...NEW_IN_V3])];
  const frequency = rest.frequency ?? DEFAULT_SETTINGS.frequency;
  const days =
    Array.isArray(rest.days) && rest.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) && rest.days.length > 0
      ? [...new Set(rest.days)].sort()
      : [...(frequency !== 'custom' ? FREQUENCY_DAYS[frequency] : FREQUENCY_DAYS.daily)];
  const traditions = (rest.traditions ?? DEFAULT_SETTINGS.traditions).filter((x) => TRADITIONS.includes(x));

  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...rest,
    locale: isSupportedLocale(rest.locale) ? rest.locale : 'en',
    country,
    categories: categories.some((c) => !DAY_CATEGORIES.includes(c)) ? categories : DEFAULT_SETTINGS.categories,
    traditions,
    days,
    resurfaceAfter: rest.resurfaceAfter === 'halfYear' ? 'halfYear' : 'year',
    notifications: !!rest.notifications,
    // Since privacy version 1 sharing is opt-in. Nothing was ever sent before
    // (the cloud was never active), so earlier "on by default" values are reset once.
    shareFeedback: (rest.privacyVersion ?? 0) >= PRIVACY_VERSION ? rest.shareFeedback === true : false,
    privacyVersion: PRIVACY_VERSION,
    catalogVersion: CATALOG_VERSION,
    guide: cleanGuide(rest.guide, !!raw.onboarded),
  };
  // Notification kinds: only booleans; the note log: only well-formed days.
  const kinds = rest.notifyKinds && typeof rest.notifyKinds === 'object' ? rest.notifyKinds : {};
  const cleanKinds = Object.fromEntries(
    (['daily', 'milestones', 'lookBack', 'comeBack', 'badge'] as const)
      .filter((k) => typeof kinds[k] === 'boolean')
      .map((k) => [k, kinds[k]]),
  );
  if (Object.keys(cleanKinds).length) settings.notifyKinds = cleanKinds;
  else delete settings.notifyKinds;
  const log = rest.noteLog && typeof rest.noteLog === 'object' ? rest.noteLog : {};
  const cleanLog = Object.fromEntries(
    Object.entries(log).filter(([k, v]) => /^[a-zA-Z]+\d*$/.test(k) && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)),
  );
  if (Object.keys(cleanLog).length) settings.noteLog = cleanLog;
  else delete settings.noteLog;
  // Backup bookkeeping: only well-formed text values are kept.
  for (const k of ['lastBackupAt', 'backupReminderSince', 'backupNudgeAfter'] as const) {
    if (settings[k] !== undefined && (typeof settings[k] !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(settings[k]))) delete settings[k];
  }

  const flashback = cleanFlashback(rest.flashback);
  if (flashback) settings.flashback = flashback;
  else delete settings.flashback;

  const members = (raw.family?.members ?? []).map(
    (m): FamilyMember => ({
      ...m,
      avatar: typeof m.avatar === 'string' && m.avatar ? m.avatar : 'initial',
      ...(m.avatarTone && TONES.includes(m.avatarTone) ? { avatarTone: m.avatarTone } : { avatarTone: undefined }),
    }),
  ).map((m) => normalizeMember(m));
  for (const m of members) if (m.avatarTone === undefined) delete m.avatarTone;

  const highlights: Highlight[] = (Array.isArray(raw.highlights) ? raw.highlights : [])
    .filter((h) => h && typeof h.text === 'string' && h.text.trim() && h.memberId && h.date)
    .map((h) => {
      if (h.ageAtHighlight === undefined || groupForAge(h.ageAtHighlight) === 'child') return h;
      const { ageAtHighlight, ...rest } = h;
      const stamp = stampFromAge(ageAtHighlight);
      return {
        ...rest,
        ...(stamp.age !== undefined ? { ageAtHighlight: stamp.age } : null),
        ...(stamp.group ? { groupAtHighlight: stamp.group } : null),
      };
    });
  const hasHighlight = (date: string, memberId: string) =>
    highlights.some((h) => h.date === date && h.memberId === memberId);

  const entries: Entry[] = (raw.entries ?? []).map((e) => {
    const locale = e.locale && isSupportedLocale(e.locale) ? e.locale : undefined;
    const answers = (e.answers ?? []).map((original) => {
      // Ages of 13 and up become the category; the answer itself never changes.
      const stamp = stampFromAge(original.ageAtAnswer);
      let a: Answer = original;
      if (stamp.group) {
        const { ageAtAnswer: _age, ...rest } = original;
        a = { ...rest, groupAtAnswer: stamp.group };
      }
      if (a.highlight === undefined) return a;
      const { highlight, ...answer } = a;
      const text = typeof highlight === 'string' ? highlight.trim() : '';
      if (text && !hasHighlight(e.date, a.memberId)) {
        highlights.push({
          date: e.date,
          memberId: a.memberId,
          text,
          ...(stamp.age !== undefined ? { ageAtHighlight: stamp.age } : null),
          ...(stamp.group ? { groupAtHighlight: stamp.group } : null),
          ...(locale ? { locale } : null),
        });
      }
      return answer;
    });
    const entry: Entry = { ...e, answers, speakingOrder: e.speakingOrder ?? [] };
    if (locale) entry.locale = locale;
    else delete entry.locale;
    return entry;
  });

  const specialDays: SpecialDay[] = (Array.isArray(raw.specialDays) ? raw.specialDays : []).filter(
    (d) => d && d.id && d.kind && typeof d.date === 'string',
  );
  const questionOverrides: Record<string, string> =
    raw.questionOverrides && typeof raw.questionOverrides === 'object' ? { ...raw.questionOverrides } : {};

  const data: AppData = {
    onboarded: !!raw.onboarded,
    family: raw.family ? { ...raw.family, members } : null,
    settings,
    entries,
    highlights,
    specialDays,
    questionOverrides,
  };
  return { data, changed: JSON.stringify(data) !== before };
}
