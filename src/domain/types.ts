/**
 * Core domain model for SameDay.
 * These types are shared by the UI, the local (prototype) repository and the
 * future Supabase repository, and mirror the tables in supabase/migrations.
 */

export type Locale = 'nl' | 'en';

/** Text available in every supported language. */
export type LocalizedText = Record<Locale, string>;

export type AvatarKind =
  | 'rainbow'
  | 'sun'
  | 'heart'
  | 'star'
  | 'moon'
  | 'cloud'
  | 'leaf'
  | 'flower';

export type MemberRole = 'parent' | 'child';

export interface FamilyMember {
  id: string;
  firstName: string;
  /** ISO date (yyyy-mm-dd). Derived from the age given during onboarding. */
  birthDate: string;
  avatar: AvatarKind;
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

export interface Question {
  id: string;
  category: QuestionCategory;
  /** Youngest age for which the question works at the table. */
  minAge: number;
  text: LocalizedText;
  /** Simpler phrasing shown to young children (≈3–7). */
  youngText?: LocalizedText;
  /** Set for questions that belong to a holiday. */
  holidayId?: string;
}

export type Tradition =
  | 'secular'
  | 'christian'
  | 'islamic'
  | 'jewish'
  | 'hindu'
  | 'lunar';

/** Pictograms available for holidays (kept as plain strings in the domain layer). */
export type HolidayIcon =
  | 'fireworks' | 'crown' | 'bouquet' | 'mugHeart' | 'pumpkin' | 'mitre' | 'easterEgg' | 'christmasTree'
  | 'crescentStar' | 'lantern' | 'honeyPot' | 'menorah' | 'colorSplash' | 'diya' | 'paperLantern' | 'mooncake';

export type Region = 'NL' | 'BE' | 'GB' | 'US' | 'DE' | 'INT';

export interface Holiday {
  id: string;
  name: LocalizedText;
  tradition: Tradition;
  /** Regions where the holiday is widely celebrated; 'INT' means everywhere. */
  regions: Region[];
  /** Concrete dates (yyyy-mm-dd) for lunar/movable feasts, or a fixed MM-DD. */
  dates: string[] | { fixed: string };
  /** Name of a SameDay pictogram (see src/components/icons). */
  icon: HolidayIcon;
}

export type Frequency = 'daily' | 'weekdays' | 'threePerWeek' | 'weekends';

export interface Settings {
  locale: Locale;
  frequency: Frequency;
  categories: QuestionCategory[];
  traditions: Tradition[];
  region: Region;
  /** When true, questions are filtered and phrased for the youngest member. */
  ageAdaptive: boolean;
  reminderTime: string; // HH:mm
}

export interface Answer {
  memberId: string;
  /** Age of the member at the moment of answering. */
  ageAtAnswer: number;
  highlight?: string;
  answer?: string;
}

/** One evening at the table. */
export interface Entry {
  id: string;
  date: string; // yyyy-mm-dd
  questionId: string;
  speakingOrder: string[];
  answers: Answer[];
}

export interface AppData {
  onboarded: boolean;
  family: Family | null;
  settings: Settings;
  entries: Entry[];
}
