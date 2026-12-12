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
