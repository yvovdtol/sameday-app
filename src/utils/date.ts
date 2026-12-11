import type { CountryCode, Locale } from '@/domain/types';
import { localeInfo } from '@/i18n/locales';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as yyyy-mm-dd (no timezone shifts). */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Developer test only (see src/dev/devTools.ts): shifts "today" so returning
 * questions can be tried without waiting half a year. Always 0 in the
 * published app.
 */
let dayOffset = 0;
export function setDayOffset(days: number) {
  dayOffset = days;
}
export function getDayOffset() {
  return dayOffset;
}

export function todayISO(): string {
  const d = new Date();
  if (dayOffset) d.setDate(d.getDate() + dayOffset);
  return toISODate(d);
}

export function addDays(iso: string, days: number): string {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function addYears(iso: string, years: number): string {
  const d = fromISODate(iso);
  d.setFullYear(d.getFullYear() + years);
  return toISODate(d);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const ms = fromISODate(toIso).getTime() - fromISODate(fromIso).getTime();
  return Math.round(ms / 86_400_000);
}

/** Whole years between birthDate and `on` (defaults to today). */
export function ageOn(birthDate: string, on: string = todayISO()): number {
  const b = fromISODate(birthDate);
  const o = fromISODate(on);
  let age = o.getFullYear() - b.getFullYear();
  const beforeBirthday =
    o.getMonth() < b.getMonth() || (o.getMonth() === b.getMonth() && o.getDate() < b.getDate());
  if (beforeBirthday) age -= 1;
  return Math.max(0, age);
}

/**
 * Onboarding only asks for an age. We store an approximate birth date
 * (mid-year) so ages keep growing naturally over the years.
 */
export function birthDateFromAge(age: number, on: string = todayISO()): string {
  const o = fromISODate(on);
  const candidate = new Date(o.getFullYear() - age, 6, 1);
  // Make sure the computed age matches what the parent entered.
  if (ageOn(toISODate(candidate), on) !== age) candidate.setFullYear(candidate.getFullYear() - 1);
  return toISODate(candidate);
}

/**
 * BCP 47 tag for dates: the app language combined with the chosen country,
 * e.g. Dutch in Belgium → nl-BE, English in the US → en-US.
 */
export function dateLocaleTag(locale: Locale, country: CountryCode): string {
  return country && country !== 'INT' ? `${locale}-${country}` : localeInfo(locale).defaultTag;
}

/** Format a yyyy-mm-dd date; `tag` comes from dateLocaleTag (useApp().dateLocale). */
export function formatDate(
  iso: string,
  tag: string,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string {
  try {
    return new Intl.DateTimeFormat(tag, opts).format(fromISODate(iso));
  } catch {
    try {
      return new Intl.DateTimeFormat(tag.split('-')[0], opts).format(fromISODate(iso));
    } catch {
      return iso;
    }
  }
}

export function formatWeekday(iso: string, tag: string): string {
  return formatDate(iso, tag, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Deterministic number for a date, used to rotate questions & speaking order. */
export function dayNumber(iso: string): number {
  return Math.floor(fromISODate(iso).getTime() / 86_400_000);
}

/** "18:00" → "18:00", "6:00 PM", … in the family's language and country. */
export function formatTime(hhmm: string, tag: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(2024, 0, 1, Number.isFinite(h) ? h : 18, Number.isFinite(m) ? m : 0);
  try {
    return new Intl.DateTimeFormat(tag, { hour: 'numeric', minute: '2-digit' }).format(d);
  } catch {
    return hhmm;
  }
}
