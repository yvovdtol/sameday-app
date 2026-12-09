import { HOLIDAYS, holidayNameKey } from '@/content/holidays';
import { QUESTION_CATALOG, QUESTIONS_BY_ID, questionWording } from '@/content/questions';
import { addDays, addYears, ageOn, dayNumber, daysBetween, fromISODate, toISODate } from '@/utils/date';
import { seededRandom, shuffle } from '@/utils/random';
import type {
  AgeBand,
  Entry,
  Family,
  FamilyMember,
  Frequency,
  Holiday,
  Locale,
  Question,
  QuestionCategory,
  Settings,
} from './types';

export function ageBand(age: number): AgeBand {
  if (age <= 7) return 'young';
  if (age <= 12) return 'kid';
  if (age <= 17) return 'teen';
  return 'adult';
}

export function youngestAge(family: Family | null, on?: string): number {
  if (!family || family.members.length === 0) return 18;
  return Math.min(...family.members.map((m) => ageOn(m.birthDate, on)));
}

/**
 * Phrase a question in a language, for a specific age (simpler wording for
 * young children). Falls back to English when a translation is missing.
 */
export function questionText(
  question: Question | string,
  locale: Locale,
  age?: number,
  ageAdaptive = true,
): string {
  const w = questionWording(question, locale);
  if (ageAdaptive && age !== undefined && ageBand(age) === 'young' && w.y) return w.y;
  return w.t;
}

/** True when a simpler wording exists and would be used for this family. */
export function hasYoungWording(question: Question, locale: Locale, family: Family | null, settings: Settings): boolean {
  return settings.ageAdaptive && ageBand(youngestAge(family)) === 'young' && !!questionWording(question, locale).y;
}

/**
 * Optional "keep talking" follow-ups for one person at the table, in their
 * language. With age-adaptive questions on, only follow-ups suited to their
 * age are offered (at most three). Questions without follow-ups return [].
 * Follow-ups are prompts for the conversation: they are never stored.
 */
export function followUpsFor(question: Question | string, locale: Locale, age?: number, ageAdaptive = true): string[] {
  const q = typeof question === 'string' ? QUESTIONS_BY_ID[question] : question;
  const ages = q?.followUps;
  if (!q || !ages?.length) return [];
  const texts = questionWording(q, locale).f ?? questionWording(q, 'en').f ?? [];
  return ages
    .map((minAge, i) => ({ minAge, text: texts[i] }))
    .filter((x) => !!x.text && (!ageAdaptive || age === undefined || age >= x.minAge))
    .map((x) => x.text as string)
    .slice(0, 3);
}

// ---------------------------------------------------------------------------
// Holidays & culture
// ---------------------------------------------------------------------------

/** Holiday questions are optional: they follow the 'holidays' category. */
export const holidaysEnabled = (settings: Settings) => settings.categories.includes('holidays');

/** n-th weekday (0 = Sunday) of a month; n = -1 for the last one. */
function nthWeekday(year: number, month: number, weekday: number, n: number): string {
  if (n > 0) {
    const first = new Date(year, month - 1, 1);
    const offset = (weekday - first.getDay() + 7) % 7;
    return toISODate(new Date(year, month - 1, 1 + offset + (n - 1) * 7));
  }
  const last = new Date(year, month, 0);
  const back = (last.getDay() - weekday + 7) % 7;
  return toISODate(new Date(year, month - 1, last.getDate() - back));
}

export function holidayDatesAround(h: Holiday, year: number): string[] {
  const d = h.dates;
  if ('list' in d) return d.list;
  const years = [year - 1, year, year + 1];
  if ('fixed' in d) return years.map((y) => `${y}-${d.fixed}`);
  return years.map((y) => nthWeekday(y, d.nth.month, d.nth.weekday, d.nth.n));
}

export function isHolidayRelevant(h: Holiday, settings: Settings): boolean {
  const traditionOk = settings.traditions.includes(h.tradition);
  const countryOk = h.countries === 'all' || h.countries.includes(settings.country);
  return traditionOk && countryOk;
}

/** Dictionary key for a holiday's localized name: use with `t.dynamic`. */
export const holidayNamePath = (h: Holiday) => `holidays.${holidayNameKey(h)}`;

/** Holiday celebrated on `date`, or whose eve is `date` (only when holiday questions are on). */
export function activeHoliday(date: string, settings: Settings): Holiday | null {
  if (!holidaysEnabled(settings)) return null;
  const year = fromISODate(date).getFullYear();
  const tomorrow = addDays(date, 1);
  for (const h of HOLIDAYS) {
    if (!isHolidayRelevant(h, settings)) continue;
    const dates = holidayDatesAround(h, year);
    if (dates.includes(date) || dates.includes(tomorrow)) return h;
  }
  return null;
}

export interface UpcomingHoliday {
  holiday: Holiday;
  date: string;
  inDays: number;
}

export function upcomingHolidays(date: string, settings: Settings, windowDays = 45): UpcomingHoliday[] {
  if (!holidaysEnabled(settings)) return [];
  const year = fromISODate(date).getFullYear();
  const found: UpcomingHoliday[] = [];
  for (const h of HOLIDAYS) {
    if (!isHolidayRelevant(h, settings)) continue;
    const next = holidayDatesAround(h, year)
      .filter((d) => d >= date)
      .sort()[0];
    if (!next) continue;
    const inDays = daysBetween(date, next);
    if (inDays <= windowDays) found.push({ holiday: h, date: next, inDays });
  }
  return found.sort((a, b) => a.inDays - b.inDays);
}

// ---------------------------------------------------------------------------
// Question of the day
// ---------------------------------------------------------------------------

/** A question may come back after about six months … */
export const RESURFACE_MIN_DAYS = 182;
/** … and gets priority once a year has passed. */
export const RESURFACE_MAX_DAYS = 365;

export type QuestionReason = 'holiday' | 'anniversary' | 'resurfaced' | 'rotation';

export interface DailyQuestion {
  question: Question;
  reason: QuestionReason;
  holiday?: Holiday;
  /** The earlier entry this question resurfaces from, if any. */
  previous?: Entry;
}

/** Regular (non-holiday) questions that fit the family's settings and ages. */
export function eligibleQuestions(family: Family | null, settings: Settings, date: string): Question[] {
  const minAge = youngestAge(family, date);
  return QUESTION_CATALOG.filter(
    (q) =>
      !q.holiday &&
      settings.categories.includes(q.category) &&
      // Thanks to the young wording, a question only needs to suit the youngest member.
      (!settings.ageAdaptive || q.minAge <= Math.max(minAge, 3)),
  );
}

/** Last date (before `date`) on which each question was asked. */
function lastAskedMap(entries: Entry[], date: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const e of entries) {
    if (e.date >= date) continue;
    const prev = map.get(e.questionId);
    if (!prev || e.date > prev) map.set(e.questionId, e.date);
  }
  return map;
}

export function questionForDay(
  date: string,
  family: Family | null,
  settings: Settings,
  entries: Entry[],
): DailyQuestion {
  // 1. A holiday the family celebrates wins (if holiday questions are on).
  const holiday = activeHoliday(date, settings);
  if (holiday) {
    const q = QUESTIONS_BY_ID[holiday.questionId];
    if (q) return { question: q, reason: 'holiday', holiday, previous: latestEntryFor(q.id, entries, date) };
  }

  // 2. The SameDay ritual: the question asked one (or more) years ago today returns,
  //    as long as its category is still switched on. Ids are language independent,
  //    so this works even when the family has switched language since.
  for (let years = 1; years <= 10; years++) {
    const past = entries.find((e) => e.date === addYears(date, -years));
    const q = past && QUESTIONS_BY_ID[past.questionId];
    if (past && q && !q.holiday && settings.categories.includes(q.category)) {
      return { question: q, reason: 'anniversary', previous: past };
    }
  }

  // 3. Rotation: new questions, mixed with questions asked 6–12 months ago.
  const pool = eligibleQuestions(family, settings, date);
  const candidates = pool.length > 0 ? pool : QUESTION_CATALOG.filter((q) => !q.holiday);
  const last = lastAskedMap(entries, date);
  const age = (q: Question) => {
    const d = last.get(q.id);
    return d ? daysBetween(d, date) : Infinity;
  };
  const rand = seededRandom(dayNumber(date) * 7919);
  const pick = (list: Question[]) => list[Math.floor(rand() * list.length)];

  const fresh = candidates.filter((q) => !last.has(q.id));
  const due = candidates.filter((q) => last.has(q.id) && age(q) >= RESURFACE_MIN_DAYS);
  const overdue = due.filter((q) => age(q) >= RESURFACE_MAX_DAYS);
  const roll = rand();

  let question: Question;
  let reason: QuestionReason;
  if (overdue.length > 0 && (fresh.length === 0 || roll < 0.7)) {
    question = pick(overdue);
    reason = 'resurfaced';
  } else if (due.length > 0 && (fresh.length === 0 || roll < 0.3)) {
    question = pick(due);
    reason = 'resurfaced';
  } else if (fresh.length > 0) {
    question = pick(fresh);
    reason = 'rotation';
  } else {
    // Everything was asked recently (small selection): take the longest-ago one.
    const oldest = Math.max(...candidates.map(age));
    question = pick(candidates.filter((q) => age(q) === oldest));
    reason = 'rotation';
  }
  return { question, reason, previous: latestEntryFor(question.id, entries, date) };
}

/**
 * Example questions for a category, phrased for the youngest at the table.
 * For holidays: questions of holidays relevant to the family's country and
 * traditions.
 */
export function exampleQuestions(
  category: QuestionCategory,
  family: Family | null,
  settings: Settings,
  locale: Locale,
  count = 4,
): string[] {
  const youngest = youngestAge(family);
  let list: Question[];
  if (category === 'holidays') {
    const ids = [...new Set(HOLIDAYS.filter((h) => isHolidayRelevant(h, settings)).map((h) => h.questionId))];
    list = ids.map((id) => QUESTIONS_BY_ID[id]).filter(Boolean);
  } else {
    list = QUESTION_CATALOG.filter((q) => q.category === category && !q.holiday);
    if (settings.ageAdaptive) {
      const suitable = list.filter((q) => q.minAge <= Math.max(youngest, 3));
      if (suitable.length > 0) list = suitable;
    }
  }
  return list.slice(0, count).map((q) => questionText(q, locale, youngest, settings.ageAdaptive));
}

export function latestEntryFor(questionId: string, entries: Entry[], before?: string): Entry | undefined {
  return entries
    .filter((e) => e.questionId === questionId && (!before || e.date < before))
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
}

/** Entries for the same question, newest first. */
export function entriesForQuestion(questionId: string, entries: Entry[]): Entry[] {
  return entries
    .filter((e) => e.questionId === questionId)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

// ---------------------------------------------------------------------------
// Speaking order
// ---------------------------------------------------------------------------

/**
 * A different speaking order every day: deterministic per date so the whole
 * family sees the same order, with `round` to reshuffle on request.
 * Nobody starts two days in a row when it can be avoided.
 */
export function speakingOrder(members: FamilyMember[], date: string, round = 0): FamilyMember[] {
  if (members.length <= 1) return members;
  const sorted = [...members].sort((a, b) => a.id.localeCompare(b.id));
  const order = shuffle(sorted, seededRandom(dayNumber(date) * 31 + round * 101));
  if (round === 0) {
    const yesterdayFirst = shuffle(sorted, seededRandom(dayNumber(addDays(date, -1)) * 31))[0];
    if (order[0].id === yesterdayFirst.id) order.push(order.shift()!);
  }
  return order;
}

// ---------------------------------------------------------------------------
// Frequency
// ---------------------------------------------------------------------------

export function isQuestionDay(date: string, frequency: Frequency): boolean {
  const dow = fromISODate(date).getDay(); // 0 = Sunday
  switch (frequency) {
    case 'daily':
      return true;
    case 'weekdays':
      return dow >= 1 && dow <= 5;
    case 'threePerWeek':
      return dow === 1 || dow === 3 || dow === 5;
    case 'weekends':
      return dow === 0 || dow === 5 || dow === 6;
  }
}

export function nextQuestionDay(date: string, frequency: Frequency): string {
  let d = addDays(date, 1);
  for (let i = 0; i < 7 && !isQuestionDay(d, frequency); i++) d = addDays(d, 1);
  return d;
}
