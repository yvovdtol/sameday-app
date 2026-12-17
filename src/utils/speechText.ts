/** Joins spoken text to what was already typed, with one space between. */
export function joinSpoken(before: string, spoken: string): string {
  const s = spoken.trim();
  if (!s) return before;
  const b = before.replace(/\s+$/, '');
  return b ? `${b} ${s}` : s;
}
