/**
 * Checks that every language is complete:
 * - every dictionary has the same keys and the same {placeholders} as Dutch
 * - every catalog question has wording in every language (and a young-child
 *   wording wherever English has one), and exactly as many "keep talking"
 *   follow-ups as the catalog lists ages for
 * - every holiday, country and avatar has a name in every dictionary
 *
 * Run with `npm run check:i18n`. Exits with code 1 when something is missing.
 */
import { readFileSync } from 'node:fs';
import { COUNTRY_CODES } from '../src/content/countries.ts';
import { HOLIDAY_NAME_KEYS } from '../src/content/holidays.ts';
import { MOMENT_NAME_KEYS } from '../src/content/moments.ts';
import { QUESTION_CATALOG } from '../src/content/questions/catalog.ts';
import { de as qde } from '../src/content/questions/text/de.ts';
import { en as qen } from '../src/content/questions/text/en.ts';
import { es as qes } from '../src/content/questions/text/es.ts';
import { fr as qfr } from '../src/content/questions/text/fr.ts';
import { it as qit } from '../src/content/questions/text/it.ts';
import { nl as qnl } from '../src/content/questions/text/nl.ts';
import { pt as qpt } from '../src/content/questions/text/pt.ts';
import { tr as qtr } from '../src/content/questions/text/tr.ts';
import { de } from '../src/i18n/dictionaries/de.ts';
import { en } from '../src/i18n/dictionaries/en.ts';
import { es } from '../src/i18n/dictionaries/es.ts';
import { fr } from '../src/i18n/dictionaries/fr.ts';
import { it } from '../src/i18n/dictionaries/it.ts';
import { nl } from '../src/i18n/dictionaries/nl.ts';
import { pt } from '../src/i18n/dictionaries/pt.ts';
import { tr } from '../src/i18n/dictionaries/tr.ts';

type Tree = { [key: string]: string | Tree };
const dictionaries: Record<string, Tree> = { nl, en, de, fr, es, it, pt, tr };
const questions: Record<string, Record<string, { t: string; y?: string; f?: string[] }>> = {
  nl: qnl, en: qen, de: qde, fr: qfr, es: qes, it: qit, pt: qpt, tr: qtr,
};

const problems: string[] = [];

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out.set(key, v);
    else for (const [kk, vv] of flatten(v, key)) out.set(kk, vv);
  }
  return out;
}
// Plural blocks count as their variable: `{count, plural, one {…} other {…}}` → {count}.
const flatPlurals = (s: string) => s.replace(/\{(\w+), plural,(?:[^{}]|\{[^{}]*\})*\}/g, '{$1}');
const placeholders = (s: string) =>
  [...new Set([...flatPlurals(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join(',');
// Plural messages must have an `other` form.
const badPlural = (s: string) => s.includes(', plural,') && !/other\s*\{/.test(s);

// 1. Dictionaries
const source = flatten(nl);
for (const [code, dict] of Object.entries(dictionaries)) {
  const flat = flatten(dict);
  for (const [key, text] of source) {
    const other = flat.get(key);
    if (other === undefined) problems.push(`[${code}] missing key ${key}`);
    else if (!other.trim()) problems.push(`[${code}] empty text for ${key}`);
    else if (placeholders(other) !== placeholders(text)) problems.push(`[${code}] placeholders differ in ${key}`);
    else if (badPlural(other)) problems.push(`[${code}] plural without "other" in ${key}`);
  }
  for (const key of flat.keys()) if (!source.has(key)) problems.push(`[${code}] unknown key ${key}`);
  for (const h of [...HOLIDAY_NAME_KEYS, ...MOMENT_NAME_KEYS]) if (!flat.has(`holidays.${h}`)) problems.push(`[${code}] no name for holiday ${h}`);
  for (const c of COUNTRY_CODES) if (!flat.has(`countries.${c}`)) problems.push(`[${code}] no name for country ${c}`);
}

// Avatar names (the library imports app modules, so read its groups from source).
const library = readFileSync(new URL('../src/components/avatars/library.ts', import.meta.url), 'utf8');
const groups = library.slice(library.indexOf('AVATAR_GROUPS = {'), library.indexOf('} as const'));
const avatars = [...groups.matchAll(/'(\w+)'/g)].map((m) => m[1]);
for (const [code, dict] of Object.entries(dictionaries)) {
  const flat = flatten(dict);
  for (const a of avatars) if (!flat.has(`avatarNames.${a}`)) problems.push(`[${code}] no name for avatar ${a}`);
}

// 2. Questions
const ids = new Set(QUESTION_CATALOG.map((q) => q.id));
if (ids.size !== QUESTION_CATALOG.length) problems.push('duplicate question ids in the catalog');
for (const [code, texts] of Object.entries(questions)) {
  for (const id of ids) {
    const w = texts[id];
    if (!w?.t?.trim()) problems.push(`[${code}] question ${id} has no wording`);
    else if (qen[id]?.y && !w.y) problems.push(`[${code}] question ${id} has no young-child wording`);
    const want = QUESTION_CATALOG.find((q) => q.id === id)?.followUps?.length ?? 0;
    const got = (w?.f ?? []).filter((x) => x.trim()).length;
    if (got !== want) problems.push(`[${code}] question ${id} has ${got} follow-ups, catalog lists ${want}`);
  }
  for (const id of Object.keys(texts)) if (!ids.has(id)) problems.push(`[${code}] wording for unknown question ${id}`);
}

const perCategory = new Map<string, number>();
for (const q of QUESTION_CATALOG) if (!q.holiday && q.category !== 'special') perCategory.set(q.category, (perCategory.get(q.category) ?? 0) + 1);
for (const [cat, n] of perCategory) if (n < 5) problems.push(`category ${cat} has only ${n} questions (want ≥ 5)`);

if (problems.length) {
  console.error(`i18n check: ${problems.length} problem(s)\n` + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log(
  `i18n check OK: ${Object.keys(dictionaries).length} languages, ${source.size} UI texts, ` +
    `${ids.size} questions (${QUESTION_CATALOG.reduce((n, q) => n + (q.followUps?.length ?? 0), 0)} follow-ups), ${HOLIDAY_NAME_KEYS.length} holidays, ${COUNTRY_CODES.length} countries, ${avatars.length} avatars.`,
);
