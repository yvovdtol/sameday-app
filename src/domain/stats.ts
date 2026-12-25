import { addDays, addYears, todayISO } from '@/utils/date';
import type { AppData, Entry } from './types';

/**
 * Family statistics, always computed from what is actually stored, so they
 * can never drift: editing an answer or highlight never counts twice.
 *
 * - A shared moment is a unique day with at least one written answer or highlight.
 * - Answers: written answers (skipped turns don't count).
 * - Highlights: highlights of the day (one per member per day).
 * - Favourites: answers and highlights marked with a heart.
 * - Returning: evenings where an earlier answered question was answered again.
 */
export interface FamilyStats {
  /** First day with SameDay (the family's start, or an earlier memory). */
  since: string | null;
  moments: number;
  answers: number;
  highlights: number;
  favorites: number;
  returning: number;
}

export interface DateRange {
  from?: string;
  to?: string;
}

const inRange = (date: string, r: DateRange) => (!r.from || date >= r.from) && (!r.to || date <= r.to);
const hasAnswer = (e: Entry) => e.answers.some((a) => !!a.answer?.trim());

/** Days with at least one answer or highlight, sorted. */
export function momentDays(data: AppData, range: DateRange = {}): string[] {
  const days = new Set<string>();
  for (const e of data.entries) if (inRange(e.date, range) && hasAnswer(e)) days.add(e.date);
  for (const h of data.highlights) if (inRange(h.date, range) && h.text.trim()) days.add(h.date);
  return [...days].sort();
}

/** Entries (sorted by date) where a question was answered again after an earlier answered evening. */
export function returningEntries(data: AppData, range: DateRange = {}): Entry[] {
  const sorted = data.entries.filter(hasAnswer).sort((a, b) => (a.date < b.date ? -1 : 1));
  const seen = new Set<string>();
  const out: Entry[] = [];
  for (const e of sorted) {
    if (seen.has(e.questionId) && inRange(e.date, range)) out.push(e);
    seen.add(e.questionId);
  }
  return out;
}

export function familyStats(data: AppData, range: DateRange = {}): FamilyStats {
  const days = momentDays(data);
  const created = data.family?.createdAt?.slice(0, 10) ?? null;
  const since = [created, days[0]].filter((d): d is string => !!d).sort()[0] ?? null;
  let answers = 0;
  let favorites = 0;
  for (const e of data.entries) {
    if (!inRange(e.date, range)) continue;
    for (const a of e.answers) {
      if (!a.answer?.trim()) continue;
      answers += 1;
      if (a.favorite) favorites += 1;
    }
  }
  const highlights = data.highlights.filter((h) => inRange(h.date, range) && h.text.trim());
  favorites += highlights.filter((h) => h.favorite).length;
  return {
    since,
    moments: momentDays(data, range).length,
    answers,
    highlights: highlights.length,
    favorites,
    returning: returningEntries(data, range).length,
  };
}

// ---------------------------------------------------------------------------
// Milestones: quiet, positive markers. No streaks, no points, nothing to lose.
// ---------------------------------------------------------------------------

/** Moment counts that are celebrated; after 1000 every 500 more (see momentMilestoneCounts). */
export const MOMENT_MILESTONES = [10, 25, 50, 100, 250, 365, 500, 750, 1000] as const;

export type MilestoneId =
  | 'firstMoment'
  | `moments${number}`
  | 'highlights50'
  | 'answers100'
  | 'halfYear'
  | 'year'
  | `years${number}`
  | 'firstReturn';

export interface Milestone {
  id: MilestoneId;
  /** Day the milestone was reached, or null when it is still ahead. */
  date: string | null;
}

export const MILESTONE_ORDER: MilestoneId[] = [
  'firstMoment',
  'moments10',
  'moments25',
  'halfYear',
  'firstReturn',
  'moments50',
  'highlights50',
  'answers100',
  'year',
  'moments100',
  'moments250',
  'moments365',
  'moments500',
  'years2',
  'moments750',
  'moments1000',
];

/** Celebrated moment counts up to (and one past) `total`: 10 … 1000, then 1500, 2000, … */
export function momentMilestoneCounts(total: number): number[] {
  const out: number[] = [...MOMENT_MILESTONES];
  for (let n = 1500; n <= Math.max(1500, total + 500); n += 500) out.push(n);
  return out;
}

/** The number in a `moments250` or `years3` id. */
export const milestoneNumber = (id: string) => Number(/\d+$/.exec(id)?.[0] ?? NaN);

/** The bigger milestones get a little extra celebration: 100+ moments and every anniversary from a year. */
export function isBigMilestone(id: MilestoneId): boolean {
  if (id === 'year' || id.startsWith('years')) return true;
  return id.startsWith('moments') && milestoneNumber(id) >= 100;
}

/** Display name of a milestone (`milestones.*` keys, with a counted form for the open-ended ones). */
export function milestoneLabel(t: (key: string, params?: Record<string, string | number>) => string, id: MilestoneId): string {
  const fixed = t(`milestones.${id}`);
  if (fixed !== `milestones.${id}`) return fixed;
  const n = milestoneNumber(id);
  if (id.startsWith('years')) return t('milestones.yearsN', { count: n });
  return t('milestones.momentsN', { count: n });
}

/** Date on which a running count first reaches `n`, given (date, increment) events. */
function reachedOn(events: { date: string; n: number }[], target: number): string | null {
  let total = 0;
  for (const e of [...events].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    total += e.n;
    if (total >= target) return e.date;
  }
  return null;
}

export function milestones(data: AppData, today: string = todayISO()): Milestone[] {
  const days = momentDays(data);
  const dayEvents = days.map((date) => ({ date, n: 1 }));
  const answerEvents = data.entries.map((e) => ({ date: e.date, n: e.answers.filter((a) => a.answer?.trim()).length }));
  const highlightEvents = data.highlights.filter((h) => h.text.trim()).map((h) => ({ date: h.date, n: 1 }));
  // Anniversaries count from the first shared moment (the first evening at the table).
  const first = days[0] ?? null;
  const after = (d: string) => (first && d <= today ? d : null);

  const dates: Partial<Record<MilestoneId, string | null>> = {
    firstMoment: first,
    highlights50: reachedOn(highlightEvents, 50),
    answers100: reachedOn(answerEvents, 100),
    halfYear: first ? after(addDays(first, 182)) : null,
    year: first ? after(addYears(first, 1)) : null,
    firstReturn: returningEntries(data)[0]?.date ?? null,
  };
  const counts = momentMilestoneCounts(days.length);
  for (const n of counts) dates[`moments${n}`] = reachedOn(dayEvents, n);
  const order: MilestoneId[] = [...MILESTONE_ORDER];
  for (const n of counts) if (!order.includes(`moments${n}`)) order.push(`moments${n}`);
  // Every further year: 2, 3, … (one still ahead is listed as the next one).
  const years = first ? Math.max(2, fullYears(first, today) + 1) : 2;
  for (let y = 2; y <= years; y++) {
    dates[`years${y}`] = first ? after(addYears(first, y)) : null;
    if (!order.includes(`years${y}`)) order.push(`years${y}`);
  }
  return order.map((id) => ({ id, date: dates[id] ?? null }));
}

function fullYears(from: string, to: string): number {
  let y = 0;
  while (addYears(from, y + 1) <= to) y++;
  return y;
}
