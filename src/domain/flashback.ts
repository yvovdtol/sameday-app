/**
 * Family Flashback: now and then a small family quiz with the family's own
 * answers from half a year or longer ago ("Who said this?").
 *
 * - Made on the phone from stored answers and fixed templates. No AI, no
 *   network: nothing leaves the device and it works offline.
 * - A surprise, not a routine: at most about three times a year, no
 *   notification, no points, no ranking, and nothing is kept about who
 *   guessed right.
 * - An evening is used once. Whatever a family leaves out never comes back
 *   here; the memory itself stays untouched.
 * - Careful by default. Only questions from the hand-picked list, never an
 *   evening with a possibly sad answer, a thumbs down, or something about (or
 *   by) someone who is no longer at the table, and never visitors.
 *
 * Pure functions: the same family on the same day always gets the same quiz.
 */
import { flashbackKind, type FlashbackKind } from '@/content/questions/flashback';
import { plainWords, saysNothing, soundsSensitive } from '@/content/questions/flashbackWords';
import { addDays, daysBetween } from '@/utils/date';
import { seededRandom, shuffle } from '@/utils/random';
import { activeMembers } from './family';
import { youngestAge } from './questionEngine';
import type { Answer, AppData, FlashbackState } from './types';

export const FLASHBACK = {
  /** Answers are at least half a year old… */
  minAge: 182,
  /** …and preferably not much older than a year. */
  preferredMaxAge: 395,
  /** Only when there are enough different evenings, so leaving some out is no problem. */
  minEvenings: 8,
  /** Memories in one Flashback. */
  rounds: 5,
  /** Extra memories that take the place of ones that are left out. */
  spares: 3,
  /** At least this many days between two Flashbacks, plus a surprise of up to `spread` days. */
  interval: 120,
  spread: 45,
  /** "Later" puts the card away for this long. */
  later: 14,
  /** Longer answers are not quoted. */
  maxQuote: 160,
  maxOption: 90,
  /** From this age of the youngest: also choose between written answers. */
  readingAge: 6,
} as const;

export interface FlashbackQuote {
  memberId: string;
  text: string;
  age?: number;
  group?: 'teen' | 'adult';
}

interface RoundBase {
  entryId: string;
  questionId: string;
  date: string;
  /** Whose answer it is about. */
  quote: FlashbackQuote;
}

export type FlashbackRound =
  /** "Who said this?" Choose between the people who were at the table. */
  | (RoundBase & { kind: 'who'; options: string[] })
  /** "What did Dad say?" Choose between the real answers of that evening. */
  | (RoundBase & { kind: 'what'; options: FlashbackQuote[] })
  /** "Has your answer changed?" Say today's answer out loud, then look back. */
  | (RoundBase & { kind: 'still' });

interface Evening {
  id: string;
  questionId: string;
  date: string;
  kind: FlashbackKind;
  quotes: FlashbackQuote[];
}

const quoteOf = (a: Answer): FlashbackQuote => ({
  memberId: a.memberId,
  text: a.answer!.trim(),
  ...(a.ageAtAnswer !== undefined ? { age: a.ageAtAnswer } : null),
  ...(a.groupAtAnswer ? { group: a.groupAtAnswer } : null),
});

/** Does the text contain this name as a whole word? */
const mentions = (plain: string, name: string) => !!name && ` ${plain} `.includes(` ${name} `);

/** Earlier evenings that may be used, in no particular order. */
function eveningsFor(data: AppData, today: string, tonight?: string): Evening[] {
  const active = new Set(activeMembers(data.family).map((m) => m.id));
  const gone = (data.family?.members ?? []).filter((m) => m.archived).map((m) => plainWords(m.firstName));
  const used = new Set(data.settings.flashback?.used);
  // Opened before: only the memories a parent may already have looked through.
  const ready = data.settings.flashback?.ready;
  const picked = ready ? new Set(ready) : null;
  const latest = new Map<string, string>();
  for (const e of data.entries) if ((latest.get(e.questionId) ?? '') < e.date) latest.set(e.questionId, e.date);

  const out: Evening[] = [];
  for (const e of data.entries) {
    const kind = flashbackKind(e.questionId);
    if (!kind || used.has(e.id) || (picked && !picked.has(e.id)) || e.feedback === 'down') continue;
    // Tonight's question keeps its earlier answers hidden until everyone had a turn.
    if (e.questionId === tonight) continue;
    if (daysBetween(e.date, today) < FLASHBACK.minAge) continue;
    // Asked again since: the family has already seen these answers side by side.
    if (latest.get(e.questionId) !== e.date) continue;
    const written = e.answers.filter((a) => a.answer?.trim());
    const locales = new Set([e.locale ?? data.settings.locale, data.settings.locale]);
    // One painful answer leaves the whole evening out, whoever gave it.
    if (written.some((a) => soundsSensitive(a.answer!, locales) || gone.some((n) => mentions(plainWords(a.answer!), n)))) continue;
    const quotes = written
      .filter((a) => active.has(a.memberId) && a.answer!.trim().length <= FLASHBACK.maxQuote && !saysNothing(a.answer!, locales))
      .map(quoteOf);
    if (quotes.length) out.push({ id: e.id, questionId: e.questionId, date: e.date, kind, quotes });
  }
  return out;
}

/** The round of one kind about one person on one evening, or null when that does not work. */
function makeRound(
  kind: FlashbackRound['kind'],
  evening: Evening,
  quote: FlashbackQuote,
  names: string[],
  rand: () => number,
): FlashbackRound | null {
  const base: RoundBase = { entryId: evening.id, questionId: evening.questionId, date: evening.date, quote };
  if (kind === 'still') return evening.kind === 'taste' ? { ...base, kind } : null;
  // Someone's name in the answer gives it away.
  const fair = (q: FlashbackQuote) => !names.some((n) => mentions(plainWords(q.text), n));
  const same = (q: FlashbackQuote) => plainWords(q.text) === plainWords(quote.text);
  const others = evening.quotes.filter((q) => q.memberId !== quote.memberId);
  if (!fair(quote) || !others.length || others.some(same)) return null;
  if (kind === 'who') {
    // Family order, so the names are where everyone expects them.
    return { ...base, kind, options: evening.quotes.map((q) => q.memberId) };
  }
  if (evening.kind === 'fantasy' || quote.text.length > FLASHBACK.maxOption) return null;
  const seen = new Set([plainWords(quote.text)]);
  const wrong = shuffle(others, rand).filter((q) => {
    const key = plainWords(q.text);
    if (seen.has(key) || !fair(q) || q.text.length > FLASHBACK.maxOption) return false;
    seen.add(key);
    return true;
  });
  return wrong.length ? { ...base, kind, options: shuffle([quote, ...wrong.slice(0, 2)], rand) } : null;
}

function seedOf(data: AppData, extra: string): number {
  let h = 2166136261;
  for (const c of `${data.family?.id ?? ''}|${data.settings.flashback?.count ?? 0}|${extra}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Five memories plus a few spares: varied kinds, everyone about equally often. */
export function flashbackRounds(data: AppData, today: string, tonight?: string): FlashbackRound[] {
  const members = activeMembers(data.family);
  if (members.length < 2) return [];
  const order = new Map(members.map((m, i) => [m.id, i]));
  const names = members.map((m) => plainWords(m.firstName));
  const rand = seededRandom(seedOf(data, 'rounds'));
  const recent = (e: Evening) => daysBetween(e.date, today) <= FLASHBACK.preferredMaxAge;
  const evenings = shuffle(
    eveningsFor(data, today, tonight).sort((a, b) => (a.id < b.id ? -1 : 1)),
    rand,
  );
  for (const e of evenings) e.quotes.sort((a, b) => order.get(a.memberId)! - order.get(b.memberId)!);
  const pool = [...evenings.filter(recent), ...evenings.filter((e) => !recent(e))];

  // Young children join in best with faces to point at and talking, not with written choices.
  const reads = youngestAge(data.family, today) >= FLASHBACK.readingAge;
  const plan: FlashbackRound['kind'][] = reads ? ['who', 'what', 'who', 'what', 'still'] : ['who', 'who', 'still', 'who', 'still'];

  const rounds: FlashbackRound[] = [];
  const turns = new Map<string, number>();
  const questions = new Set<string>();
  while (rounds.length < FLASHBACK.rounds + FLASHBACK.spares) {
    const wanted = plan[rounds.length] ?? 'who';
    const kinds = [wanted, ...(['who', 'still', 'what'] as const).filter((k) => k !== wanted && (reads || k !== 'what'))];
    const last = rounds[rounds.length - 1]?.quote.memberId;
    let best: { round: FlashbackRound; score: number } | null = null;
    for (const kind of kinds) {
      pool.forEach((e, i) => {
        if (questions.has(e.questionId)) return;
        for (const q of e.quotes) {
          // Older than about a year only when needed; then whoever had the fewest turns.
          const score = (recent(e) ? 0 : 1e6) + (turns.get(q.memberId) ?? 0) * 1e4 + (q.memberId === last ? 5e3 : 0) + i;
          if (best && score >= best.score) continue;
          const round = makeRound(kind, e, q, names, rand);
          if (round) best = { round, score };
        }
      });
      if (best) break;
    }
    const found = best as { round: FlashbackRound } | null;
    if (!found) break;
    rounds.push(found.round);
    questions.add(found.round.questionId);
    turns.set(found.round.quote.memberId, (turns.get(found.round.quote.memberId) ?? 0) + 1);
  }
  return rounds;
}

/** First day the next Flashback may appear, looking only at the previous one. */
export function nextFlashbackFrom(data: AppData): string | null {
  const s = data.settings.flashback;
  const after = s?.lastOn ? addDays(s.lastOn, FLASHBACK.interval + (seedOf(data, 'when') % (FLASHBACK.spread + 1))) : null;
  if (after && s?.laterUntil) return after > s.laterUntil ? after : s.laterUntil;
  return after ?? s?.laterUntil ?? null;
}

/** Today's Flashback, or null: most days there is none. */
export function flashbackFor(data: AppData, today: string, tonight?: string): FlashbackRound[] | null {
  if (!data.onboarded || !data.family || data.settings.flashback?.off) return null;
  const from = nextFlashbackFrom(data);
  if (from && today < from) return null;
  const rounds = flashbackRounds(data, today, tonight);
  return rounds.length >= (data.settings.flashback?.ready ? 1 : FLASHBACK.minEvenings) ? rounds : null;
}

// --- what is remembered ---

/** These evenings were shown or left out: never again. */
export const withUsed = (s: FlashbackState | undefined, entryIds: string[]): FlashbackState => ({
  ...s,
  used: [...new Set([...(s?.used ?? []), ...entryIds])],
});

/** Changed their mind: the evening may be shown after all. */
export const withoutUsed = (s: FlashbackState | undefined, entryId: string): FlashbackState => ({
  ...s,
  used: (s?.used ?? []).filter((id) => id !== entryId),
});

/** Opened: from now on this Flashback stays the same until it is finished. */
export const flashbackOpened = (s: FlashbackState | undefined, rounds: FlashbackRound[]): FlashbackState =>
  s?.ready ? s : { ...s, ready: rounds.map((r) => r.entryId) };

export function flashbackFinished(s: FlashbackState | undefined, today: string): FlashbackState {
  const { laterUntil: _later, ready: _ready, ...rest } = s ?? {};
  return { ...rest, lastOn: today, count: (s?.count ?? 0) + 1 };
}

export const flashbackLater = (s: FlashbackState | undefined, today: string): FlashbackState => ({
  ...s,
  laterUntil: addDays(today, FLASHBACK.later),
});

export function flashbackSwitched(s: FlashbackState | undefined, on: boolean): FlashbackState {
  const { off: _off, ...rest } = s ?? {};
  return on ? rest : { ...rest, off: true };
}

/** Stored data: only well-formed values are kept. */
export function cleanFlashback(raw: unknown): FlashbackState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const day = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const used = Array.isArray(r.used) ? r.used.filter((x): x is string => typeof x === 'string') : [];
  const ready = Array.isArray(r.ready) ? r.ready.filter((x): x is string => typeof x === 'string') : [];
  const out: FlashbackState = {
    ...(r.off === true ? { off: true } : null),
    ...(used.length ? { used } : null),
    ...(ready.length ? { ready } : null),
    ...(day(r.lastOn) ? { lastOn: r.lastOn } : null),
    ...(Number.isInteger(r.count) && (r.count as number) > 0 ? { count: r.count as number } : null),
    ...(day(r.laterUntil) ? { laterUntil: r.laterUntil } : null),
  };
  return Object.keys(out).length ? out : undefined;
}
