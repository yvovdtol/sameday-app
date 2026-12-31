/**
 * Core domain model for SameDay.
 * These types are shared by the UI, the local (prototype) repository and the
 * future Supabase repository, and mirror the tables in supabase/migrations.
 */

/**
 * App languages. Add a language by adding its code here, a dictionary in
 * src/i18n/dictionaries and a question file in src/content/questions/text
 * (see docs/ARCHITECTURE.md → "Een taal toevoegen").
 */
export type Locale = 'nl' | 'en' | 'de' | 'fr' | 'es' | 'it' | 'pt' | 'tr';

/** Text in some or all languages; missing languages fall back to English. */
export type LocalizedText = Partial<Record<Locale, string>> & { en: string };

/**
 * A member's personal avatar: the name of a SameDay pictogram from the avatar
 * library (src/components/avatars/library.ts) or 'initial' for just the first
 * letter of their name. Older data used eight kinds (sun, star, …) which are
 * still valid pictogram names.
 */
export type AvatarId = string;

/** Soft accent colour behind a member's avatar. */
export type AvatarTone = 'terracotta' | 'ochre' | 'sage' | 'sky' | 'rose' | 'plum';

/**
 * ISO 3166-1 alpha-2 country code, or 'INT' for "international / no country".
 * The list of supported countries lives in src/content/countries.ts.
 */
export type CountryCode = string;

export type MemberRole = 'parent' | 'child';

/**
 * Age category (docs/PROJECTBESLUITEN.md, A5). Only children have an age in
 * years, because the questions differ per year up to 12. Teenagers (13–17)
 * are a category; adults have no age at all.
 */
export type AgeGroup = 'child' | 'teen' | 'adult';

export interface FamilyMember {
  id: string;
  firstName: string;
  /** Missing in data from before v1.3; migrateData fills it in. */
  ageGroup?: AgeGroup;
  /**
   * Children only: reference date (yyyy-mm-dd) estimated from the age a parent
   * entered, so the age grows along. It is not a real birthday; real birthdays
   * are optional family days (SpecialDay 'birthday'). Removed once a child
   * turns 13: from then on only the category is kept.
   */
  birthDate?: string;
  avatar: AvatarId;
  /** Optional colour choice; defaults to the pictogram's own tone. */
  avatarTone?: AvatarTone;
  role: MemberRole;
  /**
   * Members who left the table are archived, never deleted: their earlier
   * answers stay in the memories.
   */
  archived?: boolean;
}

export interface Family {
  id: string;
  name: string;
  createdAt: string;
  members: FamilyMember[];
}

export type QuestionCategory =
  | 'gratitude'
  | 'feelings'
  | 'dreams'
  | 'family'
  | 'imagination'
  | 'values'
  | 'memories'
  | 'future'
  | 'humor'
  | 'dilemmas'
  | 'favorites'
  | 'knowing'
  | 'world'
  | 'statements'
  | 'holidays'
  | 'moments'
  | 'special';

/** Age bands used to pick and phrase questions. */
export type AgeBand = 'young' | 'kid' | 'teen' | 'adult';

/**
 * A question in the language-independent catalog. Its `id` never changes and
 * never depends on the language: entries refer to it, so a question can come
 * back months later even after the family switched language. The wording per
 * language lives in src/content/questions/text/<locale>.ts.
 */
export interface Question {
  id: string;
  category: QuestionCategory;
  /** Youngest age for which the question works at the table. */
  minAge: number;
  /** True for questions that are only asked around a holiday or family day. */
  holiday?: boolean;
  /**
   * Optional "keep talking" questions: the youngest age for each follow-up,
   * in the same order as `f` in every text file. Only for questions where a
   * gentle follow-up helps; never stored, never required.
   */
  followUps?: number[];
}

/** The wording of one question in one language. */
export interface QuestionWording {
  /** Default phrasing. */
  t: string;
  /** Simpler phrasing for young children (≈3–7), when useful. */
  y?: string;
  /** Follow-up questions, aligned with the catalog's `followUps` ages. */
  f?: string[];
}

export type Tradition =
  | 'secular'
  | 'christian'
  | 'islamic'
  | 'jewish'
  | 'hindu'
  | 'lunar';

/**
 * When a holiday falls:
 * - fixed: the same MM-DD every year
 * - nth: the n-th weekday of a month (n = -1 for the last), e.g. Thanksgiving
 * - list: concrete yyyy-mm-dd dates for lunar or movable feasts
 */
export type HolidayDates =
  | { fixed: string }
  | { nth: { month: number; weekday: number; n: number } }
  | { list: string[] };

export interface Holiday {
  /** Unique id, also used for the localized name (dictionary `holidays.<nameKey ?? id>`). */
  id: string;
  /** Shared name for variants of one holiday, e.g. Mother's Day on different dates per country. */
  nameKey?: string;
  tradition: Tradition;
  /** Countries where it is widely celebrated; 'all' means everywhere. */
  countries: CountryCode[] | 'all';
  dates: HolidayDates;
  /** Catalog id of the question asked on this holiday. */
  questionId: string;
  /** Name of a SameDay pictogram (see src/components/icons). */
  icon: string;
  /** Questions that take turns year by year (moments of the year). */
  questionIds?: string[];
  /** A moment of the year (season, quarter): follows the 'moments' category, asked on the day only. */
  moment?: boolean;
}

/** Quick choices for the question days; 'custom' when days were picked by hand. */
export type Frequency = 'daily' | 'weekdays' | 'threePerWeek' | 'weekends' | 'custom';

/** How long before an answered question comes back. */
export type ResurfaceAfter = 'halfYear' | 'year';

/** Personal family days with their own question. */
export type SpecialDayKind = 'birthday' | 'vacation' | 'anniversary' | 'schoolStart' | 'schoolEnd' | 'custom';

export interface SpecialDay {
  id: string;
  kind: SpecialDayKind;
  /** Shown as written; for birthdays the member's name is used. */
  title: string;
  /** Yearly date MM-DD (birthday, anniversary, custom), or the first day of a vacation (yyyy-mm-dd). */
  date: string;
  /** Last day of a vacation (yyyy-mm-dd). */
  until?: string;
  memberId?: string;
}

/** Optional thumbs up/down after an evening. Only question id + value are ever shared. */
export type QuestionFeedback = 'up' | 'down';

export interface Settings {
  locale: Locale;
  /** Last quick choice; `days` is the source of truth. */
  frequency: Frequency;
  /** Question days, 0 = Sunday … 6 = Saturday. */
  days: number[];
  /** Answered questions return after this period (default: a year). */
  resurfaceAfter: ResurfaceAfter;
  /**
   * Notifications on this device (needs the system permission); off by default
   * until a parent switches it on. The kinds below can each be switched off.
   */
  notifications: boolean;
  /** Which kinds of notifications; a missing value means on. */
  notifyKinds?: NotificationKinds;
  /** Milestone and anniversary notes, each sent only once: id → planned day (yyyy-mm-dd). */
  noteLog?: Record<string, string>;
  /** Send anonymous thumbs up/down totals per question (no personal data). */
  shareFeedback?: boolean;
  /** Privacy defaults the settings were last migrated to (see src/data/migrate.ts). */
  privacyVersion?: number;
  /** Last time the family was asked whether the ages are still right (yyyy-mm-dd). */
  lastAgeCheck?: string;
  /** Catalog version the category choice was made with; new categories switch on once. */
  catalogVersion?: number;
  categories: QuestionCategory[];
  traditions: Tradition[];
  /** Country for holidays and date formats; chosen separately from the language. */
  country: CountryCode;
  /** When true, questions are filtered and phrased for the youngest member. */
  ageAdaptive: boolean;
  reminderTime: string; // HH:mm
  /** Last time a backup file was made on this device (ISO date-time). */
  lastBackupAt?: string;
  /** Monthly backup reminder: the day it was switched on (yyyy-mm-dd); absent when off. */
  backupReminderSince?: string;
  /** The "no backup for a while" card on Today stays away until this day (yyyy-mm-dd). */
  backupNudgeAfter?: string;
  /** Step-by-step explanation (coach marks); see src/domain/guide.ts. */
  guide?: GuideState;
  /** Family Flashback, the occasional family quiz; see src/domain/flashback.ts. */
  flashback?: FlashbackState;
}

/** What Family Flashback remembers. Only ids and days, never the texts themselves. */
export interface FlashbackState {
  /** Switched off in Settings. */
  off?: boolean;
  /** Evenings (entry ids) that were shown or left out before; they never come again. */
  used?: string[];
  /** Evenings (entry ids) picked for a Flashback that was opened but not finished yet. */
  ready?: string[];
  /** Day the last Flashback was finished (yyyy-mm-dd). */
  lastOn?: string;
  /** How many were finished. */
  count?: number;
  /** "Later" was chosen: the card stays away until this day (yyyy-mm-dd). */
  laterUntil?: string;
}

export interface NotificationKinds {
  /** The daily reminder on question days (also holidays and family days). */
  daily?: boolean;
  /** Milestones and anniversaries. */
  milestones?: boolean;
  /** A question that comes back (a look-back). */
  lookBack?: boolean;
  /** A note after 30 and 90 days without a conversation. */
  comeBack?: boolean;
  /** A "1" on the app icon while today's question is still waiting (comes with the notification). */
  badge?: boolean;
}

/** Parts of the step-by-step explanation, each shown once when it becomes relevant. */
export type GuideStep = 'today' | 'speak' | 'highlights' | 'memories' | 'lookBack';

export interface GuideState {
  /** Parts already shown or skipped with "Skip this". */
  seen: GuideStep[];
  /** "Stop all explanations": nothing shows automatically any more. */
  off?: boolean;
  /** One part asked for again from Settings; shown even when `off`. */
  pending?: GuideStep;
}

export interface Answer {
  memberId: string;
  /** Age in years at the moment of answering (children only). */
  ageAtAnswer?: number;
  /** Category at the moment of answering, for teenagers and adults. */
  groupAtAnswer?: 'teen' | 'adult';
  answer?: string;
  /** Marked with a heart in the memories. */
  favorite?: boolean;
  /**
   * @deprecated Highlights used to be part of an answer. They now live in
   * AppData.highlights; migrateData moves old values over once.
   */
  highlight?: string;
}

/**
 * A member's "highlight of the day": fully independent of the daily question.
 * Optional, one per member per day, written whenever the family likes.
 */
export interface Highlight {
  date: string; // yyyy-mm-dd
  memberId: string;
  text: string;
  /** Age in years on that day (children only). */
  ageAtHighlight?: number;
  /** Category on that day, for teenagers and adults. */
  groupAtHighlight?: 'teen' | 'adult';
  /** Language it was written in; shown as written, never translated. */
  locale?: Locale;
  /** Marked with a heart in the memories. */
  favorite?: boolean;
}

/**
 * Someone who joined the table for one evening only, such as a visitor.
 * Not a family member: they exist only inside that evening's entry.
 */
export interface Guest {
  id: string;
  name: string;
}

/** One evening at the table. */
export interface Entry {
  id: string;
  date: string; // yyyy-mm-dd
  /** Language-independent catalog id of the question. */
  questionId: string;
  /**
   * Language the family used that evening. Answers are always stored and shown
   * exactly as written: never translated. Missing in data from before v1.1.
   */
  locale?: Locale;
  speakingOrder: string[];
  answers: Answer[];
  /** Members who were not at the table that evening (they get no turn). */
  absent?: string[];
  /** Visitors who took a turn that evening; their ids appear in speakingOrder and answers. */
  guests?: Guest[];
  /** Optional thumbs up/down for the question. */
  feedback?: QuestionFeedback;
}

export interface AppData {
  onboarded: boolean;
  family: Family | null;
  settings: Settings;
  entries: Entry[];
  /** Highlights of the day, separate from the question's answers. */
  highlights: Highlight[];
  /** Birthdays, vacations, anniversaries and other family days. */
  specialDays: SpecialDay[];
  /** A different question chosen for a day: date → question id. */
  questionOverrides: Record<string, string>;
}
