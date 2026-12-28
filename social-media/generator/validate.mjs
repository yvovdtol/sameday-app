#!/usr/bin/env node
// Controleert content tegen de regels uit CLAUDE.md, docs/MERKSTRATEGIE.md en de Brand Kit.
// Gebruik: node social-media/generator/validate.mjs   (exit 1 bij problemen)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { library, ROOT, SM_DIR } from './brand.mjs';
import { DESIGNS } from './designs.mjs';

const EMOJI = /\p{Extended_Pictographic}/u;
const HEX = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/;
// Niet beschikbaar (ROADMAP) of niet gecontroleerd: nooit als bestaande functie noemen.
const FORBIDDEN = [
  [/\bdownload/i, 'downloadoproep (app niet gepubliceerd)'],
  [/link in (the )?bio/i, 'link in bio (er is nog geen link)'],
  [/app ?store|google play|available now|out now/i, 'beschikbaarheidsclaim'],
  [/https?:\/\/|www\./i, 'link'],
  // 'year in words' en 'search' zijn sinds 2026-12 ✅ (docs/APP-FUNCTIONALITEITEN.md) en dus toegestaan.
  [/photo ?album|memory album|reminder|notification|\bsync|cloud|\baccount|\bexport|printed cards|conversation cards|\bwebsite\b/i, 'functie uit ROADMAP of nog niet aangekondigd'],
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
  // 'No account' is een bestaande eigenschap van de app en mag; andere uitspraken over accounts niet.
  // Letterlijke vragen uit de bibliotheek (tussen aanhalingstekens) vallen buiten de woordregels.
  const own = text.replace(/\bno account\b/gi, '').replace(/"([^"]+)"/g, (m, inner) => (allTexts.has(inner) ? '""' : m));
  for (const [re, why] of FORBIDDEN) {
    if (!re.test(own)) continue;
    if (why === null) {
      // streaks/points/leaderboards alleen in een ontkenning ("No streaks", "no points").
      for (const line of own.split(/[\n.]/)) if (re.test(line) && !/\bno\b|\bnot\b|without/i.test(line)) problems.push(`${where}: '${line.trim()}' noemt streaks/punten niet ontkennend`);
    } else problems.push(`${where}: ${why}`);
  }
  // Citaten tussen aanhalingstekens moeten letterlijk een vraag, kindversie of vervolgvraag zijn.
  for (const [, quoted] of text.matchAll(/"([^"]+)"/g)) {
    if (/\?$/.test(quoted) && !allTexts.has(quoted)) problems.push(`${where}: citaat "${quoted}" staat niet letterlijk in questions.json`);
  }
}

// Lanceringscontent (launch: true) mag naar de App Store en de bio-link verwijzen; hij staat nooit automatisch in de
// planning en wordt pas gebruikt na uitdrukkelijk akkoord van de eigenaar. Feiten: docs/APP-FUNCTIONALITEITEN.md.
const LAUNCH_OK = /downloadoproep|link in bio|beschikbaarheidsclaim/;

function checkPostLike(item, all, kind) {
  const problems = item.launch ? { push: (p) => LAUNCH_OK.test(p) || all.push(p) } : all;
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
    for (const key of ['title', 'body', 'overline', 'text', 'question', 'sub', 'note', 'closing', 'italic', 'label', 'by', 'footer', 'screenLabel', 'screenText', 'stamp', 'stampTop', 'hook', 'cta'])
      if (typeof s[key] === 'string') checkText(`${where}.${key}`, s[key], problems);
    for (const l of [...(s.lines ?? []), ...(s.rules ?? []), ...(s.messages ?? []).map((m) => m.text), ...(s.cards ?? []).map((c) => c.text), s.then?.text, s.now?.text, s.questionText, ...(s.options ?? []).map((o) => o.label)].filter(Boolean)) checkText(`${where}.lines`, l, problems);
    for (const it of s.items ?? []) if (it.questionId && !qById.has(it.questionId)) problems.push(`${where}: onbekende vraag ${it.questionId}`);
    if (s.design && s.design !== 'classic') {
      if (!DESIGNS[s.design]) problems.push(`${where}: onbekend template ${s.design}`);
      else if (!DESIGNS[s.design].kinds.includes(s.type)) problems.push(`${where}: template ${s.design} past niet bij ${s.type}`);
    }
    const icons = [s.icon, ...(s.icons ?? []), ...(s.options ?? []).map((o) => o.icon)].filter(Boolean);
    for (const n of icons) if (!existsSync(join(ROOT, 'brand/icons/duo', `${n}.svg`))) problems.push(`${where}: pictogram '${n}' staat niet in de Brand Kit`);
    if (s.doodle && !existsSync(join(ROOT, 'brand/doodles', `${s.doodle}.svg`))) problems.push(`${where}: doodle '${s.doodle}' staat niet in de Brand Kit`);
  }
  if (units.some((s) => (s.type === 'screen' || s.src) && !existsSync(join(SM_DIR, 'content/screens', `${s.src}.png`)))) problems.push(`${id}: schermopname ontbreekt in content/screens/`);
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
  // Contentvoorraad (citaten, momenten, uitdagingen, keuzes, teasers): dezelfde tekstregels.
  const bankFile = join(SM_DIR, 'content/bank.json');
  if (existsSync(bankFile)) {
    const bank = JSON.parse(readFileSync(bankFile, 'utf8'));
    const seen = new Set();
    for (const [group, list] of Object.entries(bank)) {
      if (!Array.isArray(list)) continue;
      for (const e of list) {
        if (seen.has(e.id)) problems.push(`bank ${e.id}: dubbele id`);
        seen.add(e.id);
        for (const [k, val] of Object.entries(e)) {
          if (typeof val === 'string' && !['id', 'icon', 'accent', 'pillar'].includes(k)) checkText(`bank ${e.id}.${k}`, val, problems);
          if (Array.isArray(val)) for (const x of val) {
            if (typeof x === 'string') checkText(`bank ${e.id}.${k}`, x, problems);
            else if (x?.label) checkText(`bank ${e.id}.${k}`, x.label, problems);
            if (x?.icon && !existsSync(join(ROOT, 'brand/icons/duo', `${x.icon}.svg`))) problems.push(`bank ${e.id}: pictogram '${x.icon}' ontbreekt`);
            if (x?.questionId && !qById.has(x.questionId)) problems.push(`bank ${e.id}: onbekende vraag ${x.questionId}`);
          }
        }
        if (e.icon && !existsSync(join(ROOT, 'brand/icons/duo', `${e.icon}.svg`))) problems.push(`bank ${e.id}: pictogram '${e.icon}' ontbreekt`);
        if (e.questionId && !qById.has(e.questionId)) problems.push(`bank ${e.id}: onbekende vraag ${e.questionId}`);
      }
    }
  }
  const momentsFile = join(SM_DIR, 'content/moments.json');
  if (existsSync(momentsFile)) for (const m of JSON.parse(readFileSync(momentsFile, 'utf8')).moments ?? []) {
    if (m.questionId && !qById.has(m.questionId)) problems.push(`moment ${m.id}: onbekende vraag ${m.questionId}`);
    for (const k of ['name', 'stamp', 'theme']) if (typeof m[k] === 'string') checkText(`moment ${m.id}.${k}`, m[k], problems);
  }
  for (const p of posts) if (p.holidayId && !library.holidays.some((h) => h.id === p.holidayId)) problems.push(`post ${p.id}: onbekende feestdag`);
  // Sjablonen bevatten geen eigen kleurcodes: alles via de tokens.
  for (const f of ['templates.mjs', 'designs.mjs', 'reelfx.mjs', 'profile.mjs', 'brand.mjs'].filter((f) => existsSync(join(SM_DIR, 'generator', f)))) {
    const src = readFileSync(join(SM_DIR, 'generator', f), 'utf8').replace(/\/\/.*$/gm, '');
    if (HEX.test(src.replace(/rgba\(\$\{r\}, \$\{g\}, \$\{b\}/g, ''))) problems.push(`generator/${f}: bevat een eigen kleurcode; gebruik var(--sd-color-*)`);
    if (/font-family:(?!\s*var\(--sd-font)/.test(src.replace(/font-family: '\$\{f\.family\}'/g, ''))) problems.push(`generator/${f}: eigen lettertype; gebruik var(--sd-font-*)`);
  }
  // Logo: alleen de officiële bestanden uit brand/logo/svg en brand/logo/png; nooit het woordmerk zelf zetten.
  for (const f of ['templates.mjs', 'designs.mjs', 'reelfx.mjs', 'profile.mjs'].filter((f) => existsSync(join(SM_DIR, 'generator', f)))) {
    const src = readFileSync(join(SM_DIR, 'generator', f), 'utf8');
    if (/>\s*SameDay\.?\s*</.test(src) || /class="wordmark"/.test(src)) problems.push(`generator/${f}: woordmerk als tekst gezet; gebruik logo() met een bestand uit brand/logo/svg/`);
    if (/sameday-mark\.svg|logoMark\(/.test(src)) problems.push(`generator/${f}: verwijst naar het oude beeldmerk`);
    for (const [, v] of src.matchAll(/logo\('([a-z-]+)'/g)) if (!existsSync(join(ROOT, 'brand/logo/svg', `sameday-${v}.svg`))) problems.push(`generator/${f}: logovariant '${v}' bestaat niet in brand/logo/svg/`);
  }
  // Elke doodle die de generator bij naam gebruikt, moet nog in de Brand Kit staan (bijv. TableScene is verwijderd).
  for (const f of ['templates.mjs', 'designs.mjs', 'reelfx.mjs', 'planner.mjs', 'variety.mjs']) {
    const src = readFileSync(join(SM_DIR, 'generator', f), 'utf8').replace(/\/\/.*$/gm, '');
    for (const [, n] of src.matchAll(/'([A-Z][A-Za-z]+)'/g)) {
      if (existsSync(join(ROOT, 'brand/doodles', `${n}.svg`))) continue;
      if (/^(TableScene|[A-Z][a-z]+(Scene|Cloud|Corner|Cluster|Scatter|Trail|Sprig))$/.test(n)) problems.push(`generator/${f}: doodle '${n}' staat niet (meer) in de Brand Kit`);
    }
  }
  // Geen dubbele content: binnen alles wat leeft (wachtend, goedgekeurd, geplaatst) geen herhaalde
  // hoofdvraag in de feed, geen herhaalde Reel-haak en geen herhaalde eerste captionregel.
  const queueFile = join(SM_DIR, 'content/queue.json');
  if (existsSync(queueFile)) {
    const items = JSON.parse(readFileSync(queueFile, 'utf8')).items;
    const LIVE = new Set(['pending', 'approved', 'publishing', 'published', 'failed']);
    const all = [...posts, ...reels, ...planned.posts, ...planned.reels].filter((x) => LIVE.has(items[x.id]?.status));
    const seen = { q: new Map(), hook: new Map(), first: new Map() };
    const dup = (kind, key, id, label) => {
      if (!key) return;
      if (seen[kind].has(key) && seen[kind].get(key) !== id) problems.push(`dubbel: ${seen[kind].get(key)} en ${id} hebben dezelfde ${label}: ${key}`);
      else seen[kind].set(key, id);
    };
    for (const x of all) {
      const feed = items[x.id].slot !== 'story';
      const main = (x.slides ?? x.scenes).find((u) => ['question', 'dilemma', 'statement'].includes(u.type) && u.questionId);
      if (feed && main) dup('q', main.questionId, x.id, 'hoofdvraag');
      if (x.scenes) dup('hook', x.hook, x.id, 'Reel-haak');
      dup('first', x.caption.split('\n')[0], x.id, 'eerste captionregel');
    }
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
