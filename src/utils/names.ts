/** "Noor", "Noor and Daan", "Sam, Noor and Daan" with the word for "and" of the language. */
export function listNames(names: string[], and: string): string {
  const n = names.filter(Boolean);
  if (n.length <= 1) return n[0] ?? '';
  return `${n.slice(0, -1).join(', ')} ${and} ${n[n.length - 1]}`;
}
