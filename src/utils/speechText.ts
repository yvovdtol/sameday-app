/** Joins spoken text to what was already typed, with one space between. */
export function joinSpoken(before: string, spoken: string): string {
  const s = spoken.trim();
  if (!s) return before;
  const b = before.replace(/\s+$/, '');
  return b ? `${b} ${s}` : s;
}

/** Countries where each app language has its own speech model on phones. */
const SPEECH_REGIONS: Record<string, string[]> = {
  nl: ['NL', 'BE'],
  en: ['GB', 'US', 'AU', 'CA', 'IE', 'IN', 'NZ', 'ZA'],
  de: ['DE', 'AT', 'CH'],
  fr: ['FR', 'BE', 'CA', 'CH'],
  es: ['ES', 'MX', 'US', 'AR', 'CO', 'CL', 'PE'],
  it: ['IT', 'CH'],
  pt: ['PT', 'BR'],
  tr: ['TR'],
};

const norm = (tag: string) => tag.replace('_', '-').toLowerCase();
const langOf = (tag: string) => norm(tag).split('-')[0];

/**
 * Chooses the speech recognition language for the family: the app language
 * with the family's country where the phone has it (nl-BE), otherwise the
 * language's usual variant (en-GB for an English-speaking family in the
 * Netherlands). Prefers what is installed on the phone for offline use.
 *
 * @param wanted app language + family country, e.g. "en-NL"
 * @param fallback the language's usual tag, e.g. "en-GB"
 * @param installed / supported lists from the phone (may be empty)
 */
export function pickSpeechLocale(wanted: string, fallback: string, installed: string[], supported: string[]): string {
  const lang = langOf(wanted);
  const find = (list: string[], test: (t: string) => boolean) => list.find((t) => test(norm(t)));
  for (const list of [installed, supported]) {
    const hit =
      find(list, (t) => t === norm(wanted)) ??
      find(list, (t) => t === norm(fallback)) ??
      find(list, (t) => t.split('-')[0] === lang);
    if (hit) return hit.replace('_', '-');
  }
  const region = norm(wanted).split('-')[1]?.toUpperCase();
  return region && SPEECH_REGIONS[lang]?.includes(region) ? wanted : fallback;
}
