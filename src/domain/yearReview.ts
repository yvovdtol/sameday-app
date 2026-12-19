import { QUESTIONS_BY_ID } from '@/content/questions';
import { familyStats, milestones, type FamilyStats, type Milestone } from './stats';
import type { AppData, FamilyMember, QuestionCategory } from './types';

/**
 * "Jullie jaar in woorden": a look back on one calendar year.
 *
 * The result is plain, serialisable data (ids, dates and the texts exactly as
 * written), independent of the screen. That keeps it ready for a later
 * digital or printed family album: an album would take this same structure,
 * page by page. Nothing is sold or sent anywhere now.
 */
export interface MemoryQuote {
  date: string;
  memberId: string;
  kind: 'answer' | 'highlight';
  text: string;
  /** Age on that day, as stored. */
  age?: number;
  questionId?: string;
}

/** The same question for one member, an earlier time and in this year. */
export interface ChangedAnswer {
  questionId: string;
  memberId: string;
  then: { date: string; age?: number; text: string };
  now: { date: string; age?: number; text: string };
}

export interface MemberYear {
  memberId: string;
  answers: number;
  highlights: number;
  favorites: number;
  /** Their favourite memory of the year, or else their latest answer. */
  quote?: MemoryQuote;
  /** Category they answered most often this year. */
  topCategory?: QuestionCategory;
}

export interface YearReview {
  /** Structure version, for a future album export. */
  version: 1;
  year: string;
  from: string;
  to: string;
  /** True when the family started during this year (a partial year). */
  partial: boolean;
  stats: FamilyStats;
  favorites: MemoryQuote[];
  changes: ChangedAnswer[];
  milestones: Milestone[];
  members: MemberYear[];
}

/** Years with memories, newest first (always includes the current year). */
export function reviewYears(data: AppData, today: string): string[] {
  const years = new Set<string>([today.slice(0, 4)]);
  for (const e of data.entries) if (e.answers.some((a) => a.answer?.trim())) years.add(e.date.slice(0, 4));
  for (const h of data.highlights) years.add(h.date.slice(0, 4));
  return [...years].sort().reverse();
}

export function yearReview(data: AppData, year: string, today: string, members: FamilyMember[] = data.family?.members ?? []): YearReview {
  const from = `${year}-01-01`;
  const end = `${year}-12-31`;
  const to = end < today ? end : today;
  const range = { from, to };
  const inYear = (d: string) => d >= from && d <= to;
  const stats = familyStats(data, range);
  const partial = !!stats.since && stats.since > from;

  const quotes: MemoryQuote[] = [];
  const favoriteSet = new Set<MemoryQuote>();
  for (const e of data.entries) {
    if (!inYear(e.date)) continue;
    for (const a of e.answers) {
      if (!a.answer?.trim()) continue;
      const q: MemoryQuote = { date: e.date, memberId: a.memberId, kind: 'answer', text: a.answer.trim(), age: a.ageAtAnswer, questionId: e.questionId };
      quotes.push(q);
      if (a.favorite) favoriteSet.add(q);
    }
  }
  const highlightQuotes: MemoryQuote[] = [];
  for (const h of data.highlights) {
    if (!inYear(h.date) || !h.text.trim()) continue;
    const q: MemoryQuote = { date: h.date, memberId: h.memberId, kind: 'highlight', text: h.text.trim() };
    if (h.ageAtHighlight !== undefined) q.age = h.ageAtHighlight;
    highlightQuotes.push(q);
    if (h.favorite) favoriteSet.add(q);
  }
  const byDateDesc = (a: MemoryQuote, b: MemoryQuote) => (a.date < b.date ? 1 : -1);
  const favorites = [...favoriteSet].sort(byDateDesc);

  // Changed answers: a question answered this year that the same member answered before.
  const changes: ChangedAnswer[] = [];
  const sorted = [...data.entries].sort((a, b) => (a.date < b.date ? -1 : 1));
  const byQuestion = new Map<string, typeof sorted>();
  for (const e of sorted) byQuestion.set(e.questionId, [...(byQuestion.get(e.questionId) ?? []), e]);
  for (const e of sorted) {
    if (!inYear(e.date)) continue;
    const before = (byQuestion.get(e.questionId) ?? []).filter((x) => x.date < e.date);
    for (const a of e.answers) {
      if (!a.answer?.trim()) continue;
      const earlier = [...before].reverse().find((x) => x.answers.some((b) => b.memberId === a.memberId && b.answer?.trim()));
      const old = earlier?.answers.find((b) => b.memberId === a.memberId);
      if (!earlier || !old?.answer) continue;
      changes.push({
        questionId: e.questionId,
        memberId: a.memberId,
        then: { date: earlier.date, age: old.ageAtAnswer, text: old.answer.trim() },
        now: { date: e.date, age: a.ageAtAnswer, text: a.answer.trim() },
      });
    }
  }

  const memberYears: MemberYear[] = members
    .map((m) => {
      const own = quotes.filter((q) => q.memberId === m.id);
      const ownHighlights = highlightQuotes.filter((q) => q.memberId === m.id);
      const ownFavorites = favorites.filter((q) => q.memberId === m.id);
      const counts = new Map<QuestionCategory, number>();
      for (const q of own) {
        const c = q.questionId ? QUESTIONS_BY_ID[q.questionId]?.category : undefined;
        if (c && c !== 'holidays' && c !== 'moments' && c !== 'special') counts.set(c, (counts.get(c) ?? 0) + 1);
      }
      const topCategory = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      const quote = ownFavorites[0] ?? [...own].sort(byDateDesc)[0] ?? [...ownHighlights].sort(byDateDesc)[0];
      return {
        memberId: m.id,
        answers: own.length,
        highlights: ownHighlights.length,
        favorites: ownFavorites.length,
        ...(quote ? { quote } : null),
        ...(topCategory ? { topCategory } : null),
      };
    })
    .filter((m) => m.answers + m.highlights > 0);

  return {
    version: 1,
    year,
    from,
    to,
    partial,
    stats,
    favorites: favorites.slice(0, 6),
    changes: changes.sort((a, b) => (a.now.date < b.now.date ? 1 : -1)).slice(0, 4),
    milestones: milestones(data, today).filter((m) => m.date && inYear(m.date)),
    members: memberYears,
  };
}
