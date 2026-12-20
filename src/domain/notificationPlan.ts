/**
 * Which conversation notifications go out, and when. Pure logic, no device
 * access: src/services/reminders.ts schedules the result as local
 * notifications on the device (no push server, nothing leaves the device).
 *
 * Less is more:
 * - At most one conversation notification a day, always at the family's
 *   reminder time. A special note replaces the daily reminder, never adds one.
 * - Priority on one day: come-back note > holiday or family day > look-back >
 *   anniversary > milestone > daily reminder.
 * - Special notes (milestones, anniversaries, come-back notes) at most twice
 *   a calendar month and at least 7 days apart. Each one only once.
 * - Look-backs announce real new content, so they may come more often.
 * - After a long time without a conversation the daily reminders taper off:
 *   every question day for two weeks, then once a week, then once every two
 *   weeks, and after 90 days nothing but the second come-back note.
 * - As soon as the family talks again everything is back to normal.
 * - No notifications that invite to a conversation the app cannot start
 *   (trial over, no subscription).
 * - Lock screens only ever show general text: never names or answers.
 */
import { addDays, addYears, daysBetween, dayNumber, fromISODate, toISODate } from '@/utils/date';
import { parseTime, reminderTextNumber } from '@/utils/time';
import { holidayNamePath, questionForDay } from './questionEngine';
import { milestoneNumber, milestones, momentDays } from './stats';
import type { AppData, NotificationKinds } from './types';

export type NoteKind = 'daily' | 'holiday' | 'familyDay' | 'lookBack' | 'milestone' | 'anniversary' | 'comeBack';

/** Dictionary keys plus parameters; the caller translates them. */
export interface NoteText {
  key: string;
  params?: Record<string, string | number>;
  /** Params that are dictionary keys themselves (e.g. a holiday name). */
  keyParams?: Record<string, string>;
}

export interface PlannedNote {
  at: Date;
  kind: NoteKind;
  /** For special notes: the milestone/anniversary/come-back id (see `noteLog`). */
  id?: string;
  title: NoteText;
  body: NoteText;
}

export interface NotePlan {
  notes: PlannedNote[];
  /** Updated log of special notes (id → day), to be stored in the settings. */
  log: Record<string, string>;
}

export interface PlanOptions {
  now: Date;
  /** Tonight's question has been started: nothing more today. */
  startedToday?: boolean;
  /**
   * Conversations can be started until this moment (end of a trial). `null`:
   * no limit. `'none'`: no new conversations possible now (trial over).
   */
  until?: Date | null | 'none';
}

/** Days of silence before the come-back notes. */
export const COME_BACK_DAYS = [30, 90] as const;
/** Daily reminders taper off: every question day, then weekly, then every other week, then none. */
export const TAPER = { everyDay: 14, weekly: 44, none: 90 } as const;
/** Special notes: at least this many days apart and at most this many per calendar month. */
export const SPECIAL_GAP_DAYS = 7;
export const SPECIAL_PER_MONTH = 2;
/** A milestone or anniversary that cannot find a free day within this many days is skipped. */
export const SPECIAL_MAX_DELAY = 21;
/** How far ahead notes are planned (planned again every time the app opens). */
export const PLAN_DAYS_AHEAD = 92;

/** Number of text variants per kind (`noteTexts.<kind>N` in every dictionary). */
export const NOTE_VARIANTS = { lookBack: 4, milestone: 3, comeBack30: 3, comeBack90: 2, anniversaryYear: 2 } as const;

/** Every kind is on unless switched off; all need `settings.notifications` (the permission). */
export function notificationKinds(kinds: NotificationKinds | undefined): Required<NotificationKinds> {
  return {
    daily: kinds?.daily !== false,
    milestones: kinds?.milestones !== false,
    lookBack: kinds?.lookBack !== false,
    comeBack: kinds?.comeBack !== false,
    badge: kinds?.badge !== false,
  };
}

const variant = (date: string, count: number, salt = 0) => ((((dayNumber(date) + salt) * 7) % count) + count) % count + 1;

/** Monday-based week number, for "once a week". */
const weekOf = (date: string) => Math.floor((dayNumber(date) + 3) / 7);

interface SpecialEvent {
  id: string;
  kind: 'milestone' | 'anniversary';
  /** First day the note may go out. */
  from: string;
  /** Tie-breaker: lower goes first. */
  rank: number;
}

/** The family's last shared moment, or its start when nothing has been shared yet. */
export function lastActiveDay(data: AppData): string | null {
  const days = momentDays(data);
  return days[days.length - 1] ?? data.family?.createdAt?.slice(0, 10) ?? null;
}

export function planNotes(data: AppData, options: PlanOptions): NotePlan {
  const s = data.settings;
  const log = { ...(s.noteLog ?? {}) };
  const none: NotePlan = { notes: [], log };
  if (!data.onboarded || !s.notifications || s.days.length === 0 || options.until === 'none') return none;
  const kinds = notificationKinds(s.notifyKinds);
  const { now } = options;
  const today = toISODate(now);
  const { hour, minute } = parseTime(s.reminderTime);
  const atOf = (date: string) => {
    const d = fromISODate(date);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute);
  };
  const until = options.until instanceof Date ? options.until.getTime() : Infinity;
  /** A planned day whose moment has not come yet (otherwise the note went out, or its day passed). */
  const ahead = (date: string) => atOf(date).getTime() > now.getTime();
  const usable = (date: string) => {
    const t = atOf(date).getTime();
    return t > now.getTime() && t <= until && !(date === today && options.startedToday);
  };
  const isQuestionDay = (date: string) => s.days.includes(fromISODate(date).getDay());
  const lastActive = lastActiveDay(data) ?? today;
  const inactive = (date: string) => daysBetween(lastActive, date);
  const end = addDays(today, PLAN_DAYS_AHEAD);

  // What tonight's question is about, per day (cached: it is asked for a few days only).
  const reasons = new Map<string, ReturnType<typeof questionForDay>>();
  const dayQuestion = (date: string) => {
    let q = reasons.get(date);
    if (!q) {
      q = questionForDay(date, data.family, s, data.entries, { specialDays: data.specialDays, overrides: data.questionOverrides });
      reasons.set(date, q);
    }
    return q;
  };
  /** A day whose question deserves its own note (holiday, family day, look-back). */
  const contentDay = (date: string) => {
    const q = dayQuestion(date);
    if (q.reason === 'special') return true;
    if (q.reason === 'holiday' && !q.holiday?.moment) return true;
    return kinds.lookBack && (q.reason === 'returning' || q.reason === 'anniversary');
  };
  /** Daily reminders taper off during a long silence. */
  const dailyAllowed = (date: string) => {
    const quiet = inactive(date);
    if (quiet <= TAPER.everyDay) return true;
    if (quiet >= TAPER.none) return false;
    const firstOfWeek = !Array.from({ length: (fromISODate(date).getDay() + 6) % 7 }, (_, i) => addDays(date, -(i + 1))).some(isQuestionDay);
    if (!firstOfWeek) return false;
    return quiet <= TAPER.weekly || weekOf(date) % 2 === 0;
  };

  const byDay = new Map<string, PlannedNote>();

  // 1. Come-back notes: after 30 and 90 days without a conversation, once per silence.
  const comeBackDays = new Set<string>();
  if (kinds.comeBack) {
    for (const n of COME_BACK_DAYS) {
      const date = addDays(lastActive, n);
      const id = `comeBack${n}:${lastActive}`;
      if (date < today || date > end) continue;
      comeBackDays.add(date);
      if (!usable(date)) continue;
      const key = n === 30 ? 'comeBack30' : 'comeBack90';
      byDay.set(date, {
        at: atOf(date),
        kind: 'comeBack',
        id,
        title: { key: 'noteTexts.comeBackTitle' },
        body: { key: `noteTexts.${key}_${variant(date, NOTE_VARIANTS[key])}` },
      });
    }
  }

  // 2. Milestones and anniversaries: each one once, spaced out, never on a busy day.
  if (kinds.milestones) {
    const reached = milestones(data, end);
    const events: SpecialEvent[] = [];
    for (const m of reached) {
      if (!m.date || m.id in log) continue;
      const isMoments = m.id.startsWith('moments');
      const isAnniversary = m.id === 'halfYear' || m.id === 'year' || m.id.startsWith('years');
      if (!isMoments && !isAnniversary) continue;
      // A milestone is reached during an evening: celebrate it on a later day.
      // An anniversary may go out on the day itself.
      const from = isMoments ? addDays(m.date, 1) : m.date;
      // Old ones (an update, a restored backup) are never sent afterwards.
      if (daysBetween(from, today) > SPECIAL_MAX_DELAY) continue;
      // Moment milestones only once they are really reached, not ahead of time.
      if (isMoments && m.date > today) continue;
      events.push({ id: m.id, kind: isMoments ? 'milestone' : 'anniversary', from, rank: isAnniversary ? 0 : 1 });
    }
    events.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : a.rank - b.rank));
    // Earlier special notes, for the spacing (anything in the log that already went out or is planned).
    const taken = Object.values(log).concat([...comeBackDays]);
    const free = (date: string) =>
      taken.every((d) => Math.abs(daysBetween(d, date)) >= SPECIAL_GAP_DAYS) &&
      taken.filter((d) => d.slice(0, 7) === date.slice(0, 7)).length < SPECIAL_PER_MONTH;
    for (const e of events) {
      let date = e.from < today ? today : e.from;
      let found: string | null = null;
      for (; daysBetween(e.from, date) <= SPECIAL_MAX_DELAY && date <= end; date = addDays(date, 1)) {
        if (!isQuestionDay(date) || !usable(date) || inactive(date) >= TAPER.none) continue;
        if (byDay.has(date) || contentDay(date) || !free(date)) continue;
        found = date;
        break;
      }
      if (!found) continue;
      taken.push(found);
      log[e.id] = found;
    }
    // Planned notes from the log that are still ahead (kept on their day, unless it became busy).
    for (const [id, date] of Object.entries(log)) {
      if (!ahead(date) || byDay.has(date)) continue;
      if (!usable(date) || contentDay(date)) {
        delete log[id];
        continue;
      }
      const note = specialNote(data, id, date, atOf(date));
      if (note) byDay.set(date, note);
    }
  }

  // 3. Every question day: holiday, family day, look-back or the daily reminder (tapering off).
  for (let date = today; date <= end; date = addDays(date, 1)) {
    if (byDay.has(date) || comeBackDays.has(date) || !isQuestionDay(date) || !usable(date) || !dailyAllowed(date)) continue;
    const q = dayQuestion(date);
    const title = { key: 'notifications.reminderTitle' };
    if (kinds.lookBack && (q.reason === 'returning' || q.reason === 'anniversary')) {
      byDay.set(date, {
        at: atOf(date),
        kind: 'lookBack',
        title: { key: 'noteTexts.lookBackTitle' },
        body:
          q.reason === 'anniversary'
            ? { key: 'notifications.anniversaryBody' }
            : { key: `noteTexts.lookBack_${variant(date, NOTE_VARIANTS.lookBack)}` },
      });
      continue;
    }
    if (!kinds.daily) continue;
    if (q.reason === 'holiday' && q.holiday && !q.holiday.moment) {
      byDay.set(date, { at: atOf(date), kind: 'holiday', title, body: { key: 'notifications.holidayBody', keyParams: { name: holidayNamePath(q.holiday) } } });
    } else if (q.reason === 'special') {
      // A family day: never the name (a birthday would show a child's name on the lock screen).
      byDay.set(date, { at: atOf(date), kind: 'familyDay', title, body: { key: 'noteTexts.familyDay' } });
    } else {
      byDay.set(date, { at: atOf(date), kind: 'daily', title, body: { key: `reminderTexts.r${reminderTextNumber(atOf(date))}` } });
    }
  }

  // Forget planned special notes that no longer fit (e.g. switched off) so they can be planned again.
  for (const [id, date] of Object.entries(log)) {
    if (ahead(date) && ![...byDay.values()].some((n) => n.id === id)) delete log[id];
  }
  const notes = [...byDay.values()].sort((a, b) => a.at.getTime() - b.at.getTime());
  return { notes, log };
}

/** Text of a milestone or anniversary note, with the real number of moments where it helps. */
function specialNote(data: AppData, id: string, date: string, at: Date): PlannedNote | null {
  const n = milestoneNumber(id);
  const count = momentDays(data, { to: date }).length;
  if (id.startsWith('moments') && Number.isFinite(n)) {
    const special = n === 10 ? 'milestone10' : n === 365 ? 'milestone365' : n === 1000 ? 'milestone1000' : null;
    return {
      at,
      kind: 'milestone',
      id,
      title: { key: 'noteTexts.milestoneTitle' },
      body: special ? { key: `noteTexts.${special}` } : { key: `noteTexts.milestone_${variant(date, NOTE_VARIANTS.milestone, n)}`, params: { count: n } },
    };
  }
  if (id === 'halfYear') {
    return { at, kind: 'anniversary', id, title: { key: 'noteTexts.halfYearTitle' }, body: { key: 'noteTexts.halfYear', params: { count } } };
  }
  const years = id === 'year' ? 1 : n;
  if (!Number.isFinite(years)) return null;
  return {
    at,
    kind: 'anniversary',
    id,
    title: { key: 'noteTexts.yearTitle', params: { years } },
    body: { key: `noteTexts.year_${variant(date, NOTE_VARIANTS.anniversaryYear)}`, params: { years, count } },
  };
}

/**
 * The backup reminder is not about a conversation, but it should not crowd one:
 * it moves to the next day (within a week) without a conversation note, or
 * stays on its own day when every day has one.
 */
export function freeDayFor(at: Date, notes: PlannedNote[]): Date {
  const busy = new Set(notes.map((n) => toISODate(n.at)));
  for (let i = 0; i < 7; i++) {
    const d = new Date(at.getFullYear(), at.getMonth(), at.getDate() + i, at.getHours(), at.getMinutes());
    if (!busy.has(toISODate(d))) return d;
  }
  return at;
}

/**
 * Combine the note log on this phone with the one from a restored backup:
 * for each id the earliest day wins, so a note that already went out is
 * never planned again.
 */
export function mergeNoteLog(
  local: Record<string, string> | undefined,
  fromBackup: Record<string, string> | undefined,
): Record<string, string> | undefined {
  const out: Record<string, string> = { ...(fromBackup ?? {}) };
  for (const [id, day] of Object.entries(local ?? {})) if (!out[id] || day < out[id]) out[id] = day;
  return Object.keys(out).length ? out : undefined;
}

/** For tests: the anniversary date `years` after a day. */
export const anniversaryOf = (first: string, years: number) => addYears(first, years);
