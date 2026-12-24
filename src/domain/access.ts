/**
 * Access to new moments after the official launch: free beta, 14-day trial,
 * subscription (see docs/PROJECTBESLUITEN.md, V1–V7 and P1–P6).
 *
 * Pure logic only. Payments are NOT active: while `COMMERCE.enabled` is false
 * every family has full access and no trial start is recorded.
 *
 * What always stays available, whatever the state: viewing, exporting,
 * backing up, restoring and deleting memories. Family data is never deleted
 * because a trial or subscription ended.
 */
import { COMMERCE } from '@/config/commerce';

/** Stored on this device only (encrypted), and carried inside every backup. */
export interface AccessRecord {
  /** First use after the launch (ISO date-time). Never moved later. */
  trialStartedAt?: string;
  /** Latest moment the app was used (ISO date-time); guards against a clock set back. */
  lastSeenAt?: string;
}

/**
 * What the app store says about the subscription. Only the store (Apple or
 * Google) decides this; a backup never grants paid access.
 */
export interface Entitlement {
  active: boolean;
  /** End of the current paid period (ISO date-time), cached for offline use. */
  expiresAt?: string;
}

export type AccessState =
  | { kind: 'freeBeta' }
  | { kind: 'trial'; daysLeft: number; endsAt: string }
  | { kind: 'subscribed'; expiresAt?: string }
  | { kind: 'expired' };

const DAY = 24 * 60 * 60 * 1000;

const time = (iso: string | undefined) => {
  if (!iso) return NaN;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : NaN;
};

/**
 * The moment used for all checks: the later of the device clock and the last
 * time the app was seen. Setting the clock back therefore never adds trial days.
 */
export function effectiveNow(record: AccessRecord, now: Date): Date {
  const seen = time(record.lastSeenAt);
  return Number.isFinite(seen) && seen > now.getTime() ? new Date(seen) : now;
}

/** Record that the app is used now; starts the trial once (only when commerce is on). */
export function touchAccess(record: AccessRecord, now: Date, commerceEnabled = COMMERCE.enabled): AccessRecord {
  if (!commerceEnabled) return record;
  const at = effectiveNow(record, now).toISOString();
  return {
    trialStartedAt: Number.isFinite(time(record.trialStartedAt)) ? record.trialStartedAt : at,
    lastSeenAt: at,
  };
}

/**
 * Combine the record on this device with the one inside a restored backup.
 * The earliest trial start and the latest "seen" moment win, so importing a
 * backup never restarts or extends a trial.
 */
export function mergeAccess(local: AccessRecord, fromBackup: AccessRecord | undefined): AccessRecord {
  const pick = (a: string | undefined, b: string | undefined, earliest: boolean) => {
    const ta = time(a);
    const tb = time(b);
    if (!Number.isFinite(ta)) return Number.isFinite(tb) ? b : undefined;
    if (!Number.isFinite(tb)) return a;
    return earliest ? (ta <= tb ? a : b) : ta >= tb ? a : b;
  };
  const merged: AccessRecord = {};
  const start = pick(local.trialStartedAt, fromBackup?.trialStartedAt, true);
  const seen = pick(local.lastSeenAt, fromBackup?.lastSeenAt, false);
  if (start) merged.trialStartedAt = start;
  if (seen) merged.lastSeenAt = seen;
  return merged;
}

/** Only keep well-formed dates from an untrusted source (a backup file). */
export function sanitizeAccess(value: unknown): AccessRecord | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const v = value as Record<string, unknown>;
  const out: AccessRecord = {};
  for (const k of ['trialStartedAt', 'lastSeenAt'] as const) {
    if (typeof v[k] === 'string' && Number.isFinite(time(v[k] as string))) out[k] = new Date(time(v[k] as string)).toISOString();
  }
  return Object.keys(out).length ? out : undefined;
}

export function accessState(
  record: AccessRecord,
  entitlement: Entitlement | null,
  now: Date,
  config: { enabled: boolean; trialDays: number } = COMMERCE,
): AccessState {
  if (!config.enabled) return { kind: 'freeBeta' };
  const at = effectiveNow(record, now).getTime();
  if (entitlement?.active) {
    const until = time(entitlement.expiresAt);
    // A cached expiry still counts offline until it has passed. Compared with the device
    // clock, like the store does: a clock that was once ahead must never lock out a subscriber.
    if (!Number.isFinite(until) || until > now.getTime()) return { kind: 'subscribed', expiresAt: entitlement.expiresAt };
  }
  const start = time(record.trialStartedAt);
  // No start recorded yet: the trial begins at this first use.
  const begin = Number.isFinite(start) ? start : at;
  const end = begin + config.trialDays * DAY;
  if (at < end) return { kind: 'trial', daysLeft: Math.ceil((end - at) / DAY), endsAt: new Date(end).toISOString() };
  return { kind: 'expired' };
}

/** New moments (answers, highlights) need the beta, a trial or a subscription. */
export const canAddMoments = (state: AccessState) => state.kind !== 'expired';

/**
 * The first conversation is free (owner's decision 20-12-2026): a family first
 * experiences one evening before the subscription screen appears. Free while
 * nothing has been saved yet, or while everything saved belongs to one evening
 * and that evening is today, so it can still be finished and given highlights.
 */
export function inFirstConversation(
  data: { entries: readonly { date: string }[]; highlights: readonly { date: string }[] },
  today: string,
): boolean {
  const dates = new Set([...data.entries, ...data.highlights].map((m) => m.date));
  return dates.size === 0 || (dates.size === 1 && dates.has(today));
}
