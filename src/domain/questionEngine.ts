import { HOLIDAYS } from '@/data/holidays';
import { QUESTIONS, QUESTIONS_BY_ID } from '@/data/questions';
import { addDays, addYears, ageOn, dayNumber, daysBetween, fromISODate } from '@/utils/date';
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

/** Phrase a question for a specific age (simpler wording for young children). */
export function questionText(
  question: Question,
  locale: Locale,
  age?: number,
  ageAdaptive = true,
): string {
  if (ageAdaptive && age !== undefined && ageBand(age) === 'young' && question.youngText) {
    return question.youngText[locale];
  }
  return question.text[locale];
}

// ---------------------------------------------------------------------------
// Holidays & culture
// ---------------------------------------------------------------------------

function holidayDatesAround(h: Holiday, year: number): string[] {
  if (Array.isArray(h.dates)) return h.dates;
  const { fixed } = h.dates;
  return [year - 1, year, year + 1].map((y) => `${y}-${fixed}`);
}

export function isHolidayRelevant(h: Holiday, settings: Settings): boolean {
  const traditionOk = settings.traditions.includes(h.tradition);
  const regionOk = h.regions.includes('INT') || h.regions.includes(settings.region);
  return traditionOk && regionOk;
}

/** Holiday celebrated on `date`, or whose eve is `date`. */
export function activeHoliday(date: string, settings: Settings): Holiday | null {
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

export type QuestionReason = 'holiday' | 'anniversary' | 'rotation';

export interface DailyQuestion {
  question: Question;
  reason: QuestionReason;
  holiday?: Holiday;
  /** The earlier entry this question resurfaces from, if any. */
  previous?: Entry;
}

export function eligibleQuestions(family: Family | null, settings: Settings, date: string): Question[] {
  const minAge = settings.ageAdaptive ? youngestAge(family, date) : 99;
  return QUESTIONS.filter(
    (q) =>
      !q.holidayId &&
      settings.categories.includes(q.category) &&
      // Thanks to youngText, a question only needs to suit the youngest member.
      (!settings.ageAdaptive || q.minAge <= Math.max(minAge, 3)),
  );
}

export function questionForDay(
  date: string,
  family: Family | null,
  settings: Settings,
  entries: Entry[],
): DailyQuestion {
  // 1. A family holiday always wins.
  const holiday = activeHoliday(date, settings);
  if (holiday) {
    const q = QUESTIONS.find((x) => x.holidayId === holiday.id);
    if (q) return { question: q, reason: 'holiday', holiday, previous: latestEntryFor(q.id, entries, date) };
  }

  // 2. The SameDay ritual: the question asked one (or more) years ago today returns.
  for (let years = 1; years <= 10; years++) {
    const past = entries.find((e) => e.date === addYears(date, -years));
    const q = past && QUESTIONS_BY_ID[past.questionId];
    if (past && q) return { question: q, reason: 'anniversary', previous: past };
  }

  // 3. Rotation through the eligible pool, skipping recent questions.
  const pool = eligibleQuestions(family, settings, date);
  const recent = new Set(
    entries.filter((e) => daysBetween(e.date, date) < 60 && e.date < date).map((e) => e.questionId),
  );
  const fresh = pool.filter((q) => !recent.has(q.id));
  const candidates = fresh.length > 0 ? fresh : pool.length > 0 ? pool : QUESTIONS.filter((q) => !q.holidayId);
  const rand = seededRandom(dayNumber(date) * 7919);
  const question = candidates[Math.floor(rand() * candidates.length)];
  return { question, reason: 'rotation', previous: latestEntryFor(question.id, entries, date) };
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
