/** Times of day and reminder moments (pure, no device access). */

const DAY = 24 * 60 * 60 * 1000;

export function parseTime(time: string): { hour: number; minute: number } {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  const hour = m ? Math.min(23, Number(m[1])) : 18;
  const minute = m ? Math.min(59, Number(m[2])) : 0;
  return { hour, minute };
}

/**
 * When the next monthly backup reminder is due: every 30 days counted from the
 * last backup (or from the day the reminder was switched on), at the family's
 * reminder time. Never in the past: an overdue reminder moves to the next
 * 30-day step, so it stays monthly instead of daily.
 */
export function nextBackupReminder(
  lastBackupAt: string | undefined,
  since: string,
  time: string,
  now: Date,
): Date {
  const parse = (v: string | undefined) => {
    if (!v) return NaN;
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : NaN;
  };
  const anchors = [parse(lastBackupAt), parse(since)].filter(Number.isFinite);
  const base = new Date(anchors.length ? Math.max(...anchors) : now.getTime());
  const { hour, minute } = parseTime(time);
  const at = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 30, hour, minute);
  while (at.getTime() <= now.getTime()) at.setDate(at.getDate() + 30);
  // Guard against a clock far in the past or future in stored data.
  if (at.getTime() - now.getTime() > 31 * DAY) return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30, hour, minute);
  return at;
}

/** Number of different daily reminder texts (`reminderTexts.r1` … `r32` in every dictionary). */
export const REMINDER_TEXT_COUNT = 32;
/** How many question days ahead the daily reminders are planned. */
export const REMINDER_DAYS_AHEAD = 14;

/**
 * The moments of the daily reminder: at most one a day, only on question
 * days, at the family's time, for the next `count` question days. Today is
 * skipped once the time has passed or tonight's question has been started.
 */
export function reminderMoments(
  now: Date,
  days: number[],
  time: string,
  skipToday: boolean,
  count = REMINDER_DAYS_AHEAD,
): Date[] {
  const { hour, minute } = parseTime(time);
  const set = new Set(days);
  const out: Date[] = [];
  if (set.size === 0) return out;
  for (let i = 0; out.length < count && i < 7 * count + 7; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute);
    if (!set.has(at.getDay())) continue;
    if (i === 0 && (skipToday || at.getTime() <= now.getTime())) continue;
    out.push(at);
  }
  return out;
}

/**
 * Which reminder text (1 … REMINDER_TEXT_COUNT) goes with a day: a fixed
 * order per date, so consecutive days never get the same text.
 */
export function reminderTextNumber(at: Date): number {
  const day = Math.floor(Date.UTC(at.getFullYear(), at.getMonth(), at.getDate()) / DAY);
  return ((day * 7) % REMINDER_TEXT_COUNT + REMINDER_TEXT_COUNT) % REMINDER_TEXT_COUNT + 1;
}
