import { QUESTIONS_BY_ID } from '@/content/questions';
import { questionText } from './questionEngine';
import type { Answer, Entry, FamilyMember, Highlight, Locale, QuestionCategory } from './types';

/**
 * The memories overview: days with the evening's answers and/or the day's
 * highlights, plus search and filters. Pure functions, so they are easy to
 * test and stay fast with thousands of answers: every day is indexed once
 * (normalised search text), filtering is a single pass.
 */
export interface MemoryDay {
  date: string;
  entry?: Entry;
  highlights: Highlight[];
  category?: QuestionCategory;
  /** Normalised question text, for searching. */
  questionKey: string;
  /** Normalised text per answer / highlight, by member id. */
  answerKeys: Map<string, string>;
  highlightKeys: Map<string, string>;
  /** What the current filter shows (set by filterMemoryDays). */
  shownAnswers?: Answer[];
  shownHighlights?: Highlight[];
}

export type MemoryKind = 'all' | 'answers' | 'highlights';

export interface MemoryFilter {
  query?: string;
  memberId: string | null;
  kind: MemoryKind;
  category: QuestionCategory | null;
  /** yyyy */
  year: string | null;
  /** mm */
  month: string | null;
  favorites: boolean;
}

export const EMPTY_FILTER: MemoryFilter = {
  memberId: null,
  kind: 'all',
  category: null,
  year: null,
  month: null,
  favorites: false,
};

/** Lower case without accents, so "creme" finds "crème". */
export const normalise = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const written = (a: Answer) => !!a.answer?.trim();

export function buildMemoryDays(
  entries: Entry[],
  highlights: Highlight[],
  members: FamilyMember[],
  locale: Locale,
): MemoryDay[] {
  const names = new Map(members.map((m) => [m.id, normalise(m.firstName)]));
  const byDate = new Map<string, MemoryDay>();
  const day = (date: string) => {
    let d = byDate.get(date);
    if (!d) {
      d = { date, highlights: [], questionKey: '', answerKeys: new Map(), highlightKeys: new Map() };
      byDate.set(date, d);
    }
    return d;
  };
  for (const e of entries) {
    if (!e.answers.some(written)) continue;
    const d = day(e.date);
    d.entry = e;
    const q = QUESTIONS_BY_ID[e.questionId];
    d.category = q?.category;
    d.questionKey = q ? normalise(questionText(q, locale)) : '';
    for (const g of e.guests ?? []) names.set(g.id, normalise(g.name));
    for (const a of e.answers) {
      if (written(a)) d.answerKeys.set(a.memberId, `${names.get(a.memberId) ?? ''} ${normalise(a.answer!)}`);
    }
  }
  for (const h of highlights) {
    if (!h.text.trim()) continue;
    const d = day(h.date);
    d.highlights.push(h);
    d.highlightKeys.set(h.memberId, `${names.get(h.memberId) ?? ''} ${normalise(h.text)}`);
  }
  return [...byDate.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Years (newest first) with the months that have memories. */
export function memoryPeriods(days: MemoryDay[]): { year: string; months: string[] }[] {
  const map = new Map<string, Set<string>>();
  for (const d of days) {
    const y = d.date.slice(0, 4);
    const set = map.get(y) ?? new Set<string>();
    set.add(d.date.slice(5, 7));
    map.set(y, set);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([year, months]) => ({ year, months: [...months].sort() }));
}

/** Days that match the filter, each with the answers and highlights to show. */
export function filterMemoryDays(days: MemoryDay[], f: MemoryFilter): MemoryDay[] {
  const words = normalise(f.query ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const matches = (text: string) => words.every((w) => text.includes(w));
  const out: MemoryDay[] = [];
  for (const d of days) {
    if (f.year && !d.date.startsWith(f.year)) continue;
    if (f.month && d.date.slice(5, 7) !== f.month) continue;
    // A question match shows the whole evening; otherwise only matching items.
    const questionHit = words.length > 0 && matches(d.questionKey);

    let answers: Answer[] = [];
    if (d.entry && f.kind !== 'highlights' && (!f.category || d.category === f.category)) {
      answers = d.entry.answers.filter(
        (a) =>
          written(a) &&
          (!f.memberId || a.memberId === f.memberId) &&
          (!f.favorites || a.favorite) &&
          (words.length === 0 || questionHit || matches(d.answerKeys.get(a.memberId) ?? '')),
      );
    }
    let highlights: Highlight[] = [];
    if (f.kind !== 'answers' && !f.category) {
      highlights = d.highlights.filter(
        (h) =>
          (!f.memberId || h.memberId === f.memberId) &&
          (!f.favorites || h.favorite) &&
          (words.length === 0 || matches(d.highlightKeys.get(h.memberId) ?? '')),
      );
    }
    if (answers.length === 0 && highlights.length === 0) continue;
    out.push({ ...d, shownAnswers: answers, shownHighlights: highlights });
  }
  return out;
}
