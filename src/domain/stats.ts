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

export type MilestoneId =
  | 'firstMoment'
  | 'moments10'
  | 'moments25'
  | 'moments50'
  | 'moments100'
  | 'highlights50'
  | 'answers100'
  | 'halfYear'
  | 'year'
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
];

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
  const { since } = familyStats(data);
  const after = (d: string) => (since && days.length > 0 && d <= today ? d : null);

  const dates: Record<MilestoneId, string | null> = {
    firstMoment: days[0] ?? null,
    moments10: reachedOn(dayEvents, 10),
    moments25: reachedOn(dayEvents, 25),
    moments50: reachedOn(dayEvents, 50),
    moments100: reachedOn(dayEvents, 100),
    highlights50: reachedOn(highlightEvents, 50),
    answers100: reachedOn(answerEvents, 100),
    halfYear: since ? after(addDays(since, 182)) : null,
    year: since ? after(addYears(since, 1)) : null,
    firstReturn: returningEntries(data)[0]?.date ?? null,
  };
  return MILESTONE_ORDER.map((id) => ({ id, date: dates[id] }));
}
