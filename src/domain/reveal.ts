import type { Translate } from '@/i18n';
import { daysBetween } from '@/utils/date';

/**
 * "Dezelfde vraag, een jaar vol nieuwe herinneringen." – with the real time
 * between the two evenings: years, a half year, or months.
 */
export function revealSubtitle(t: Translate, thenDate: string, nowDate: string): string {
  const days = daysBetween(thenDate, nowDate);
  const years = Math.floor((days + 15) / 365);
  if (years >= 1) return t('reveal.subtitleYears', { count: years });
  if (days >= 170) return t('reveal.subtitleHalfYear');
  return t('reveal.subtitleMonths', { count: Math.max(1, Math.round(days / 30.4)) });
}
