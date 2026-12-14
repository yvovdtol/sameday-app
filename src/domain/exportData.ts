import { QUESTIONS_BY_ID } from '@/content/questions';
import type { AppData, Locale } from './types';
import { questionText } from './questionEngine';

/**
 * Everything the family stored, for their own copy. Two forms:
 * - JSON: complete and machine-readable (format version 1), the same data
 *   the app keeps, so it can be imported again later;
 * - text: a readable diary, oldest evening first.
 * Nothing is sent anywhere: the family chooses where the file goes.
 */
export const EXPORT_FORMAT = 'sameday-export';
export const EXPORT_VERSION = 1;

export function exportJson(data: AppData, exportedAt = new Date().toISOString()): string {
  return JSON.stringify(
    {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt,
      family: data.family,
      settings: data.settings,
      entries: data.entries,
      highlights: data.highlights,
      specialDays: data.specialDays,
      questionOverrides: data.questionOverrides,
    },
    null,
    2,
  );
}

export interface ExportLabels {
  title: string;
  highlights: string;
  /** e.g. "{name} ({age})" is built in code: name + age label. */
  age: (age: number) => string;
  formatDate: (iso: string) => string;
}

export function exportText(data: AppData, locale: Locale, labels: ExportLabels): string {
  const names = new Map((data.family?.members ?? []).map((m) => [m.id, m.firstName]));
  const who = (id: string, age?: number) =>
    `${names.get(id) ?? '?'}${age !== undefined ? ` (${labels.age(age)})` : ''}`;
  const dates = [...new Set([...data.entries.map((e) => e.date), ...data.highlights.map((h) => h.date)])].sort();
  const lines: string[] = [`${labels.title}${data.family?.name ? ` – ${data.family.name}` : ''}`, ''];
  for (const date of dates) {
    const entry = data.entries.find((e) => e.date === date);
    for (const g of entry?.guests ?? []) names.set(g.id, g.name);
    const written = entry?.answers.filter((a) => a.answer?.trim()) ?? [];
    const hl = data.highlights.filter((h) => h.date === date && h.text.trim());
    if (!written.length && !hl.length) continue;
    lines.push(labels.formatDate(date));
    if (entry && written.length) {
      const q = QUESTIONS_BY_ID[entry.questionId];
      if (q) lines.push(questionText(q, entry.locale ?? locale));
      for (const a of written) lines.push(`  ${who(a.memberId, a.ageAtAnswer)}: ${a.answer!.trim()}`);
    }
    if (hl.length) {
      lines.push(`  ${labels.highlights}:`);
      for (const h of hl) lines.push(`  ${who(h.memberId, h.ageAtHighlight)}: ${h.text.trim()}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
