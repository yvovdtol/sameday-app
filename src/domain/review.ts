/**
 * When SameDay may ask for a store rating (owner's decision 20-12-2026).
 *
 * - Only after the family finished at least five daily questions.
 * - At most three requests in any 365 days, and at least 90 days apart.
 * - Never as a reward and never based on how happy someone seems: everyone
 *   who meets the rules gets the same quiet, native request.
 *
 * The stores decide themselves whether their dialog really appears, and the
 * app cannot know whether a rating was left. A request is counted as soon as
 * it is handed to the store.
 */
import type { Entry } from './types';

export const REVIEW_RULES = {
  minCompleted: 5,
  maxPerYear: 3,
  minDaysBetween: 90,
} as const;

const DAY = 24 * 60 * 60 * 1000;

/** What is kept on the device: the moments a request was handed to the store. */
export interface ReviewRecord {
  requests: string[];
}

/** A daily question is finished when everyone had a turn and someone answered. */
export function completedQuestions(entries: readonly Entry[]): number {
  return entries.filter(
    (e) => e.speakingOrder.length > 0
      && e.speakingOrder.every((id) => e.answers.some((a) => a.memberId === id))
      && e.answers.some((a) => !!a.answer),
  ).length;
}

export function mayRequestReview(record: ReviewRecord, completed: number, now: Date = new Date()): boolean {
  if (completed < REVIEW_RULES.minCompleted) return false;
  const times = record.requests.map((r) => Date.parse(r)).filter((t) => Number.isFinite(t));
  const lastYear = times.filter((t) => now.getTime() - t < 365 * DAY);
  if (lastYear.length >= REVIEW_RULES.maxPerYear) return false;
  const last = Math.max(...times, -Infinity);
  return now.getTime() - last >= REVIEW_RULES.minDaysBetween * DAY;
}

/** Reads a stored record leniently: anything unreadable counts as "never asked". */
export function parseReviewRecord(raw: string | null): ReviewRecord {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<ReviewRecord>) : null;
    const requests = Array.isArray(v?.requests) ? v.requests.filter((r): r is string => typeof r === 'string') : [];
    return { requests };
  } catch {
    return { requests: [] };
  }
}

/** Adds a request and keeps only the last few, so the record stays tiny. */
export function withRequest(record: ReviewRecord, now: Date = new Date()): ReviewRecord {
  return { requests: [...record.requests, now.toISOString()].slice(-REVIEW_RULES.maxPerYear * 2) };
}
