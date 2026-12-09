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

export interface FamilyMember {
  id: string;
  firstName: string;
  /** ISO date (yyyy-mm-dd). Derived from the age given during onboarding. */
  birthDate: string;
  avatar: AvatarId;
  /** Optional colour choice; defaults to the pictogram's own tone. */
  avatarTone?: AvatarTone;
  role: MemberRole;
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
  | 'holidays';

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
  /** True for questions that are only asked around a holiday. */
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
}

export type Frequency = 'daily' | 'weekdays' | 'threePerWeek' | 'weekends';

export interface Settings {
  locale: Locale;
  frequency: Frequency;
  categories: QuestionCategory[];
  traditions: Tradition[];
  /** Country for holidays and date formats; chosen separately from the language. */
  country: CountryCode;
  /** When true, questions are filtered and phrased for the youngest member. */
  ageAdaptive: boolean;
  reminderTime: string; // HH:mm
}

export interface Answer {
  memberId: string;
  /** Age of the member at the moment of answering. */
  ageAtAnswer: number;
  answer?: string;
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
  /** Age of the member on that day. */
  ageAtHighlight?: number;
  /** Language it was written in; shown as written, never translated. */
  locale?: Locale;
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
}

export interface AppData {
  onboarded: boolean;
  family: Family | null;
  settings: Settings;
  entries: Entry[];
  /** Highlights of the day, separate from the question's answers. */
  highlights: Highlight[];
}
