#!/usr/bin/env node
// Controleert content tegen de regels uit CLAUDE.md, docs/MERKSTRATEGIE.md en de Brand Kit.
// Gebruik: node social-media/generator/validate.mjs   (exit 1 bij problemen)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { library, ROOT, SM_DIR } from './brand.mjs';

const EMOJI = /\p{Extended_Pictographic}/u;
const HEX = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/;
// Niet beschikbaar (ROADMAP) of niet gecontroleerd: nooit als bestaande functie noemen.
const FORBIDDEN = [
  [/\bdownload/i, 'downloadoproep (app niet gepubliceerd)'],
  [/link in (the )?bio/i, 'link in bio (er is nog geen link)'],
  [/app ?store|google play|available now|out now/i, 'beschikbaarheidsclaim'],
  [/https?:\/\/|www\./i, 'link'],
  [/year in words|photo ?album|reminder|notification|\bsync|cloud|\baccount|\bsearch\b|\bexport/i, 'functie uit ROADMAP'],
  [/\bprivate\b|privacy|secure|\bsafe\b|encrypt|gdpr|no data|your data/i, 'privacy- of veiligheidsclaim'],
  [/best app|happiest|guarantee|scientifically|proven/i, 'onbewezen claim'],
  [/\bstreak|\bpoints?\b|leaderboard/i, null], // toegestaan, maar alleen ontkennend (zie onder)
];

const allTexts = new Set();
for (const q of library.questions) {
  allTexts.add(q.text.en);
  if (q.young?.en) allTexts.add(q.young.en);
  for (const f of q.followUps?.en ?? []) allTexts.add(f);
}
const qById = new Map(library.questions.map((q) => [q.id, q]));

function checkText(where, text, problems) {
  if (EMOJI.test(text)) problems.push(`${where}: bevat emoji`);
  if ((text.match(/!/g) ?? []).length > 1) problems.push(`${where}: meer dan één uitroepteken`);
  if (/\b[A-Z]{4,}\b/.test(text.replace(/\bSAMEDAY\b/g, ''))) problems.push(`${where}: woord in hoofdletters (schreeuwen)`);
  for (const [re, why] of FORBIDDEN) {
    if (!re.test(text)) continue;
    if (why === null) {
      // streaks/points/leaderboards alleen in een ontkenning ("No streaks", "no points").
      for (const line of text.split(/[\n.]/)) if (re.test(line) && !/\bno\b|\bnot\b|without/i.test(line)) problems.push(`${where}: '${line.trim()}' noemt streaks/punten niet ontkennend`);
    } else problems.push(`${where}: ${why}`);
  }
  // Citaten tussen aanhalingstekens moeten letterlijk een vraag, kindversie of vervolgvraag zijn.
  for (const [, quoted] of text.matchAll(/"([^"]+)"/g)) {
    if (/\?$/.test(quoted) && !allTexts.has(quoted)) problems.push(`${where}: citaat "${quoted}" staat niet letterlijk in questions.json`);
  }
}

function checkPostLike(item, problems, kind) {
  const id = `${kind} ${item.id}`;
  if (!item.caption) problems.push(`${id}: caption ontbreekt`);
  if (item.caption.length > 2200) problems.push(`${id}: caption langer dan 2200 tekens`);
  if (!Array.isArray(item.hashtags) || item.hashtags.length < 1 || item.hashtags.length > 5) problems.push(`${id}: 1–5 hashtags vereist`);
  for (const h of item.hashtags ?? []) if (!/^#[A-Za-z][A-Za-z0-9]*$/.test(h)) problems.push(`${id}: ongeldige hashtag ${h}`);
  if (!item.hashtags?.includes('#SameDayQuestion')) problems.push(`${id}: merktag #SameDayQuestion ontbreekt`);
  checkText(`${id} caption`, item.caption, problems);
  if (item.status === 'published' && !item.approvedBy) problems.push(`${id}: gepubliceerd zonder goedkeuring`);
  const units = item.slides ?? item.scenes;
  for (const [i, s] of units.entries()) {
    const where = `${id} #${i + 1}`;
    if (s.questionId && !qById.has(s.questionId)) problems.push(`${where}: onbekende vraag ${s.questionId}`);
    if (s.type === 'young' && !qById.get(s.questionId)?.young?.en) problems.push(`${where}: vraag heeft geen kindversie`);
    if (s.type === 'statement' && qById.get(s.questionId)?.category !== 'statements') problems.push(`${where}: geen stelling`);
    if (s.type === 'dilemma' && qById.get(s.questionId)?.category !== 'dilemmas') problems.push(`${where}: geen dilemma`);
    for (const key of ['title', 'body', 'overline', 'text', 'closing', 'italic', 'label']) if (typeof s[key] === 'string') checkText(`${where}.${key}`, s[key], problems);
    for (const l of s.lines ?? []) checkText(`${where}.lines`, l, problems);
    const icons = [s.icon, ...(s.icons ?? []), ...(s.options ?? []).map((o) => o.icon)].filter(Boolean);
    for (const n of icons) if (!existsSync(join(ROOT, 'brand/icons/duo', `${n}.svg`))) problems.push(`${where}: pictogram '${n}' staat niet in de Brand Kit`);
    if (s.doodle && !existsSync(join(ROOT, 'brand/doodles', `${s.doodle}.svg`))) problems.push(`${where}: doodle '${s.doodle}' staat niet in de Brand Kit`);
  }
  // De hoofdvraag van een vraagpost staat letterlijk in de caption.
  const main = units.find((s) => ['question', 'dilemma', 'statement'].includes(s.type));
  if (main && kind === 'post' && !item.caption.includes(qById.get(main.questionId)?.text.en)) problems.push(`${id}: caption bevat de vraag niet letterlijk`);
}

export function validateAll() {
  const problems = [];
  const posts = JSON.parse(readFileSync(join(SM_DIR, 'content/posts.json'), 'utf8')).posts;
  const reels = JSON.parse(readFileSync(join(SM_DIR, 'content/reels.json'), 'utf8')).reels;
  const plannedFile = join(SM_DIR, 'content/planned.json');
  const planned = existsSync(plannedFile) ? JSON.parse(readFileSync(plannedFile, 'utf8')) : { posts: [], reels: [] };
  for (const p of [...posts, ...planned.posts]) checkPostLike(p, problems, 'post');
  for (const r of [...reels, ...planned.reels]) checkPostLike(r, problems, 'reel');
  for (const p of posts) if (p.holidayId && !library.holidays.some((h) => h.id === p.holidayId)) problems.push(`post ${p.id}: onbekende feestdag`);
  // Sjablonen bevatten geen eigen kleurcodes: alles via de tokens.
  for (const f of ['templates.mjs', 'profile.mjs', 'brand.mjs']) {
    const src = readFileSync(join(SM_DIR, 'generator', f), 'utf8').replace(/\/\/.*$/gm, '');
    if (HEX.test(src.replace(/rgba\(\$\{r\}, \$\{g\}, \$\{b\}/g, ''))) problems.push(`generator/${f}: bevat een eigen kleurcode; gebruik var(--sd-color-*)`);
    if (/font-family:(?!\s*var\(--sd-font)/.test(src.replace(/font-family: '\$\{f\.family\}'/g, ''))) problems.push(`generator/${f}: eigen lettertype; gebruik var(--sd-font-*)`);
  }
  // Logo: alleen de officiële bestanden uit brand/logo/svg en brand/logo/png; nooit het woordmerk zelf zetten.
  for (const f of ['templates.mjs', 'profile.mjs']) {
    const src = readFileSync(join(SM_DIR, 'generator', f), 'utf8');
    if (/>\s*SameDay\.?\s*</.test(src) || /class="wordmark"/.test(src)) problems.push(`generator/${f}: woordmerk als tekst gezet; gebruik logo() met een bestand uit brand/logo/svg/`);
    if (/sameday-mark\.svg|logoMark\(/.test(src)) problems.push(`generator/${f}: verwijst naar het oude beeldmerk`);
    for (const [, v] of src.matchAll(/logo\('([a-z-]+)'/g)) if (!existsSync(join(ROOT, 'brand/logo/svg', `sameday-${v}.svg`))) problems.push(`generator/${f}: logovariant '${v}' bestaat niet in brand/logo/svg/`);
  }
  // Downloadlinks pas als de app gepubliceerd is.
  const links = readFileSync(join(ROOT, 'src/config/links.ts'), 'utf8');
  if (!/null as string \| null/.test(links)) problems.push('src/config/links.ts is veranderd: controleer of er nu een downloadlink is en werk de regels bij');
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = validateAll();
  if (problems.length) {
    console.error('Problemen gevonden:\n- ' + problems.join('\n- '));
    process.exit(1);
  }
  console.log('Alle content voldoet aan de regels.');
}
