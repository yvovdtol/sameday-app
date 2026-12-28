import { HOLIDAYS, holidayNameKey } from '@/content/holidays';
import { MOMENTS, momentQuestionId } from '@/content/moments';
import { QUESTION_CATALOG, QUESTIONS_BY_ID, questionWording } from '@/content/questions';
import { FIRST_QUESTIONS, QUESTION_TIMES, SIMILAR_REST_DAYS, similarGroups } from '@/content/questions/planning';
import { addDays, addYears, dayNumber, daysBetween, fromISODate, toISODate } from '@/utils/date';
import { seededRandom, shuffle } from '@/utils/random';
import { questionAge } from './age';
import { activeMembers } from './family';
import { categoryWeight, familyPreferences, weightedPick } from './preferences';
import type {
  AgeBand,
  Entry,
  Family,
  FamilyMember,
  Holiday,
  Locale,
  Question,
  QuestionCategory,
  ResurfaceAfter,
  Settings,
  SpecialDay,
  SpecialDayKind,
} from './types';

export function ageBand(age: number): AgeBand {
  if (age <= 7) return 'young';
  if (age <= 12) return 'kid';
  if (age <= 17) return 'teen';
  return 'adult';
}

export function youngestAge(family: Family | null, on?: string): number {
  const members = activeMembers(family);
  if (members.length === 0) return 18;
  return Math.min(...members.map((m) => questionAge(m, on)));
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

/** Moments of the year (season starts, quarterly look-back) follow the 'moments' category. */
export const momentsEnabled = (settings: Settings) => settings.categories.includes('moments');

/** The moment of the year on `date` for the family's country, if moments are on. Only on the day itself. */
export function activeMoment(date: string, settings: Settings): Holiday | null {
  if (!momentsEnabled(settings)) return null;
  const year = fromISODate(date).getFullYear();
  return (
    MOMENTS.find(
      (m) => (m.countries === 'all' || m.countries.includes(settings.country)) && holidayDatesAround(m, year).includes(date),
    ) ?? null
  );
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
// Family days (birthdays, vacations, anniversaries, own days)
// ---------------------------------------------------------------------------

/** Catalog question per kind of family day; vacations alternate between two. */
export const SPECIAL_QUESTIONS: Record<SpecialDayKind, string[]> = {
  birthday: ['q-birthday'],
  vacation: ['q-vacation-best', 'q-vacation-new'],
  anniversary: ['q-anniversary'],
  // School years differ per region, so the family adds these days itself.
  // Their questions take turns year by year.
  schoolStart: ['q-school-start-1', 'q-school-start-2', 'q-school-start-3', 'q-school-start-4', 'q-school-start-5'],
  schoolEnd: ['q-school-end-1', 'q-school-end-2', 'q-school-end-3', 'q-school-end-4', 'q-school-end-5'],
  custom: ['q-special-day'],
};

/** Which of a family day's questions is asked on `date`. */
function specialQuestionIndex(day: SpecialDay, date: string, count: number): number {
  if (day.kind === 'vacation') return daysBetween(day.date, date) % count;
  if (day.kind === 'schoolStart' || day.kind === 'schoolEnd') return fromISODate(date).getFullYear() % count;
  return 0;
}

/** The yearly date of a MM-DD day in a year (29 February falls on the 28th in other years). */
function yearlyDate(mmdd: string, year: number): string {
  const [m, d] = mmdd.split('-').map(Number);
  const last = new Date(year, m, 0).getDate();
  return `${year}-${String(m).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}

/** Is a family day on `date`? Vacations count every day between start and end. */
export function isSpecialDayOn(day: SpecialDay, date: string): boolean {
  if (day.kind === 'vacation') return date >= day.date && date <= (day.until ?? day.date);
  const mmdd = day.date.length === 10 ? day.date.slice(5) : day.date;
  return yearlyDate(mmdd, fromISODate(date).getFullYear()) === date;
}

/** Family days on `date` that still belong to the family (archived members' birthdays are skipped). */
export function specialDaysOn(date: string, days: SpecialDay[], family: Family | null): SpecialDay[] {
  return days.filter(
    (d) =>
      isSpecialDayOn(d, date) &&
      (!d.memberId || family?.members.some((m) => m.id === d.memberId && !m.archived)),
  );
}

/** Next date (from `date`) on which a family day falls, for the overview in the settings. */
export function nextSpecialDate(day: SpecialDay, date: string): string | null {
  if (day.kind === 'vacation') return (day.until ?? day.date) >= date ? (day.date > date ? day.date : date) : null;
  const mmdd = day.date.length === 10 ? day.date.slice(5) : day.date;
  const year = fromISODate(date).getFullYear();
  const thisYear = yearlyDate(mmdd, year);
  return thisYear >= date ? thisYear : yearlyDate(mmdd, year + 1);
}

// ---------------------------------------------------------------------------
// Question of the day
// ---------------------------------------------------------------------------

/** An answered question comes back no sooner than this many days (a year by default). */
export const RESURFACE_DAYS: Record<ResurfaceAfter, number> = { halfYear: 182, year: 365 };

/**
 * Why tonight's question was picked:
 * - chosen: the family picked another question for today
 * - special / holiday: a family day, a holiday or a moment of the year
 * - anniversary: asked exactly one (or more) years ago today
 * - returning: answered before, and the chosen period (6 or 12 months) has passed
 *   (only on a look-back day: see lookBackDay)
 * - rotation: a question the family has not had yet
 */
export type QuestionReason = 'chosen' | 'special' | 'holiday' | 'anniversary' | 'returning' | 'rotation';

export interface DailyQuestion {
  question: Question;
  reason: QuestionReason;
  holiday?: Holiday;
  specialDay?: SpecialDay;
  /** The most recent earlier entry with this question, if any. */
  previous?: Entry;
}

export interface DayContext {
  /** Questions picked by hand: date → question id. */
  overrides?: Record<string, string>;
  /** Family days. */
  specialDays?: SpecialDay[];
}

const isDayQuestion = (q: Question) => !!q.holiday;

/** Regular questions that fit the family's categories and ages. */
export function eligibleQuestions(family: Family | null, settings: Settings, date: string): Question[] {
  const minAge = youngestAge(family, date);
  return QUESTION_CATALOG.filter(
    (q) =>
      !isDayQuestion(q) &&
      settings.categories.includes(q.category) &&
      // Thanks to the young wording, a question only needs to suit the youngest member.
      (!settings.ageAdaptive || q.minAge <= Math.max(minAge, 3)),
  );
}

/** With fewer unused questions than this left, slightly older questions join in. */
const MIN_FRESH = 12;
/** How many years above the youngest at the table those questions may be meant for. */
const MAX_AGE_STRETCH = 3;

/** Does the wording ("this year", "this weekend") make sense on `date`? */
export function fitsDate(q: Question, date: string): boolean {
  const time = QUESTION_TIMES[q.id];
  if (!time) return true;
  const d = fromISODate(date);
  return (!time.months || time.months.includes(d.getMonth() + 1)) && (!time.weekdays || time.weekdays.includes(d.getDay()));
}

/**
 * New questions for the family. A family with a toddler has fewer suitable
 * questions than evenings in a year. Rather than repeating one after a few
 * weeks, questions for children a year older join in, then two and three.
 */
function freshQuestions(
  suitable: Question[],
  asked: Map<string, string>,
  usable: (q: Question) => boolean,
  family: Family | null,
  settings: Settings,
  date: string,
): Question[] {
  const isFresh = (q: Question) => !asked.has(q.id) && usable(q);
  let fresh = suitable.filter(isFresh);
  if (!settings.ageAdaptive) return fresh;
  const youngest = Math.max(youngestAge(family, date), 3);
  for (let extra = 1; extra <= MAX_AGE_STRETCH && fresh.length < MIN_FRESH; extra++) {
    fresh = QUESTION_CATALOG.filter(
      (q) => !isDayQuestion(q) && settings.categories.includes(q.category) && q.minAge <= youngest + extra && isFresh(q),
    );
  }
  return fresh;
}

/** Leaves out questions that resemble one of the past weeks, as long as something else is left. */
function withoutSimilar(fresh: Question[], asked: Map<string, string>, date: string): Question[] {
  const recent = new Set<number>();
  for (const [id, day] of asked) {
    if (daysBetween(day, date) < SIMILAR_REST_DAYS) similarGroups(id).forEach((g) => recent.add(g));
  }
  if (recent.size === 0) return fresh;
  const other = fresh.filter((q) => !similarGroups(q.id).some((g) => recent.has(g)));
  return other.length > 0 ? other : fresh;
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

/** Look-backs start once the family has used SameDay for half a year. */
export const LOOK_BACK_START_DAYS = 182;
/** From about a year of use, look-backs come more often. */
const LOOK_BACK_YEAR_DAYS = 330;
/**
 * Chance on a day that may have a look-back. Because a look-back day is never
 * followed by another, this nets out at about 1 in 7 question days, and from
 * a year of use about 1 in 4.
 */
const LOOK_BACK_CHANCE = { halfYear: 1 / 5, year: 1 / 3 };

const isLookBackEntry = (entry: Entry, entries: Entry[]) => {
  const q = QUESTIONS_BY_ID[entry.questionId];
  return !!q && !isDayQuestion(q) && entries.some((e) => e.questionId === entry.questionId && e.date < entry.date);
};

/**
 * Is `date` a day for a look-back (a question answered before)? Never in the
 * first half year of use, never two in a row, otherwise about 1 in 7 days and
 * from about a year of use 1 in 4. Deterministic per date, so every device of
 * the family agrees. Which question comes back still depends on the period
 * (6 or 12 months) the family chose.
 */
export function lookBackDay(date: string, entries: Entry[]): boolean {
  const earlier = entries.filter((e) => e.date < date);
  if (earlier.length === 0) return false;
  const first = earlier.reduce((a, b) => (a.date < b.date ? a : b)).date;
  const usage = daysBetween(first, date);
  if (usage < LOOK_BACK_START_DAYS) return false;
  const latest = earlier.reduce((a, b) => (a.date > b.date ? a : b));
  if (isLookBackEntry(latest, earlier)) return false;
  const chance = usage >= LOOK_BACK_YEAR_DAYS ? LOOK_BACK_CHANCE.year : LOOK_BACK_CHANCE.halfYear;
  return seededRandom(dayNumber(date) * 4243 + 17)() < chance;
}

interface Pick {
  question: Question;
  reason: 'returning' | 'rotation';
}

/**
 * The rotation: new questions, mixed with answered questions whose period has
 * passed. A question never comes back before that period unless every
 * suitable question has been asked. New questions are picked category first,
 * so serious, light and playful evenings alternate, and look-alike questions
 * stay weeks apart.
 */
function rotationPick(
  date: string,
  family: Family | null,
  settings: Settings,
  entries: Entry[],
  exclude: Set<string>,
  salt = 0,
  lookBack = lookBackDay(date, entries),
): Pick | null {
  const pool = eligibleQuestions(family, settings, date);
  const base = pool.length > 0 ? pool : QUESTION_CATALOG.filter((q) => !isDayQuestion(q));
  const allowed = base.filter((q) => !exclude.has(q.id));
  const timely = allowed.filter((q) => fitsDate(q, date));
  const candidates = timely.length > 0 ? timely : allowed;
  if (candidates.length === 0) return null;
  const period = RESURFACE_DAYS[settings.resurfaceAfter ?? 'year'];
  const last = lastAskedMap(entries, date);
  const age = (q: Question) => {
    const d = last.get(q.id);
    return d ? daysBetween(d, date) : Infinity;
  };
  const rand = seededRandom(dayNumber(date) * 7919 + salt * 104729);
  const pickFrom = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];

  let fresh = freshQuestions(candidates, last, (q) => !exclude.has(q.id) && fitsDate(q, date), family, settings, date);
  fresh = withoutSimilar(fresh, last, date);
  if (last.size === 0) {
    // The first evening decides whether a family comes back: start with a sure one.
    const first = fresh.filter((q) => FIRST_QUESTIONS.includes(q.id));
    if (first.length > 0) fresh = first;
  }
  // Thumbs up/down only change the order: a question the family did not like
  // waits behind the others, liked categories come a little more often.
  const prefs = familyPreferences(entries);
  const liked = (q: Question) => Math.sign(prefs.question.get(q.id) ?? 0);
  const due = candidates
    .filter((q) => last.has(q.id) && age(q) >= period)
    .sort((a, b) => liked(b) - liked(a) || age(b) - age(a));
  // Yesterday's category is avoided when possible, for variety.
  const yesterday = [...entries].filter((e) => e.date < date).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const avoidCategory = yesterday ? QUESTIONS_BY_ID[yesterday.questionId]?.category : undefined;

  if (due.length > 0 && (fresh.length === 0 || lookBack)) {
    // The longest-waiting questions come back first.
    return { question: pickFrom(due.slice(0, 3)), reason: 'returning' };
  }
  if (fresh.length > 0) {
    let cats = [...new Set(fresh.map((q) => q.category))];
    if (cats.length > 1 && avoidCategory) cats = cats.filter((c) => c !== avoidCategory);
    const cat = weightedPick(cats, (c) => categoryWeight(prefs, c), rand());
    return { question: pickFrom(fresh.filter((q) => q.category === cat)), reason: 'rotation' };
  }
  // Everything was asked recently (a small selection): the longest-ago one.
  const oldest = Math.max(...candidates.map(age));
  return { question: pickFrom(candidates.filter((q) => age(q) === oldest)), reason: 'rotation' };
}

export function questionForDay(
  date: string,
  family: Family | null,
  settings: Settings,
  entries: Entry[],
  context: DayContext = {},
): DailyQuestion {
  const previousOf = (q: Question) => latestEntryFor(q.id, entries, date);

  // 0. A question the family picked for today.
  const chosen = context.overrides?.[date] && QUESTIONS_BY_ID[context.overrides[date]];
  if (chosen) return { question: chosen, reason: 'chosen', previous: previousOf(chosen) };

  // 1. A family day: birthday, vacation, anniversary or an own day.
  if (settings.categories.includes('special')) {
    const day = specialDaysOn(date, context.specialDays ?? [], family)[0];
    if (day) {
      const ids = SPECIAL_QUESTIONS[day.kind];
      const q = QUESTIONS_BY_ID[ids[specialQuestionIndex(day, date, ids.length)]];
      if (q) return { question: q, reason: 'special', specialDay: day, previous: previousOf(q) };
    }
  }

  // 2. A holiday the family celebrates (if holiday questions are on).
  const holiday = activeHoliday(date, settings);
  if (holiday) {
    const q = QUESTIONS_BY_ID[holiday.questionId];
    if (q) return { question: q, reason: 'holiday', holiday, previous: previousOf(q) };
  }

  // 2b. A moment of the year: the start of a season or a quarterly look-back.
  const moment = activeMoment(date, settings);
  if (moment) {
    const q = QUESTIONS_BY_ID[momentQuestionId(moment, fromISODate(date).getFullYear())];
    if (q) return { question: q, reason: 'holiday', holiday: moment, previous: previousOf(q) };
  }

  // 3. The SameDay ritual: the question of exactly one (or more) years ago returns,
  //    as long as its category is still on. Ids are language independent, so
  //    this works even after a language switch, and age variants are the same question.
  //    Only on a look-back day (see lookBackDay), so new questions stay the rule.
  const lookBack = lookBackDay(date, entries);
  const last = lastAskedMap(entries, date);
  const period = RESURFACE_DAYS[settings.resurfaceAfter ?? 'year'];
  for (let years = 1; lookBack && years <= 10; years++) {
    const past = entries.find((e) => e.date === addYears(date, -years));
    const q = past && QUESTIONS_BY_ID[past.questionId];
    const lastAsked = q && last.get(q.id);
    if (past && q && !isDayQuestion(q) && fitsDate(q, date) && settings.categories.includes(q.category) && lastAsked && daysBetween(lastAsked, date) >= period) {
      return { question: q, reason: 'anniversary', previous: past };
    }
  }

  // 4. Rotation with returning questions.
  const pick = rotationPick(date, family, settings, entries, new Set(), 0, lookBack)!;
  return { question: pick.question, reason: pick.reason, previous: previousOf(pick.question) };
}

/**
 * Another question for today, when the family would rather talk about
 * something else. `tried` lists the ids already shown today.
 */
export function alternativeQuestion(
  date: string,
  family: Family | null,
  settings: Settings,
  entries: Entry[],
  tried: string[],
): Question | null {
  return rotationPick(date, family, settings, entries, new Set(tried), tried.length)?.question ?? null;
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
  } else if (category === 'moments') {
    // One question per kind of moment the family gets (seasons depend on the country).
    const year = new Date().getFullYear();
    const ids = [...new Set(
      MOMENTS.filter((m) => m.countries === 'all' || m.countries.includes(settings.country)).map((m) => momentQuestionId(m, year)),
    )];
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
 * A different speaking order every question day: deterministic per date so
 * the whole family sees the same order, with `round` to reshuffle on request.
 * Whoever started the previous conversation (`lastFirst`) does not start
 * again, and over time everybody gets a turn to begin.
 */
export function speakingOrder(
  members: FamilyMember[],
  date: string,
  round = 0,
  entries: Entry[] = [],
): FamilyMember[] {
  if (members.length <= 1) return members;
  const sorted = [...members].sort((a, b) => a.id.localeCompare(b.id));
  const order = shuffle(sorted, seededRandom(dayNumber(date) * 31 + round * 101));
  if (round > 0) return order;
  // Who started the most recent conversations (newest first)?
  const earlier = entries
    .filter((e) => e.date < date && e.speakingOrder.length > 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((e) => e.speakingOrder[0]);
  if (earlier.length === 0) return order;
  // Prefer whoever has waited longest to begin.
  const waited = (id: string) => {
    const i = earlier.indexOf(id);
    return i === -1 ? Infinity : i;
  };
  const best = Math.max(...order.map((m) => waited(m.id)));
  const first = order.find((m) => waited(m.id) === best)!;
  return [first, ...order.filter((m) => m.id !== first.id)];
}

// ---------------------------------------------------------------------------
// Question days
// ---------------------------------------------------------------------------

/** Is `date` one of the family's question days (0 = Sunday … 6 = Saturday)? */
export function isQuestionDay(date: string, days: number[]): boolean {
  return days.length === 0 || days.includes(fromISODate(date).getDay());
}

export function nextQuestionDay(date: string, days: number[]): string {
  let d = addDays(date, 1);
  for (let i = 0; i < 7 && !isQuestionDay(d, days); i++) d = addDays(d, 1);
  return d;
}
