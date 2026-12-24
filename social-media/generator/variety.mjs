// Variatiemotor: kiest per slide een template (designs.mjs), achtergrond, accentkleur, logopositie en doodle,
// zodat opeenvolgende posts er zichtbaar anders uitzien. Houdt rekening met content/history.json
// (alles wat eerder gegenereerd of gepubliceerd is) en met de keuzes van dezelfde planrun.
// Deterministisch: dezelfde id + dezelfde geschiedenis geeft dezelfde keuze (reproduceerbare renders).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { ACCENTS, SM_DIR } from './brand.mjs';
import { DESIGNS } from './designs.mjs';

// Per template: welke logoposities en doodles getest zijn zonder botsing (visueel gecontroleerd).
// Eerste logopositie = standaard. deco: false = template kiest zelf / geen vrij decoratieslot.
const OPTIONS = {
  giant: { logo: ['tl'], deco: false, bgs: ['soft', 'background', 'surface'] },
  bubble: { logo: ['tl'], deco: true, bgs: ['background', 'surface', 'soft'] },
  sticky: { logo: ['bc', 'tl'], deco: true, bgs: ['soft', 'background'] },
  arch: { logo: ['tl', 'bc'], deco: true, bgs: ['background', 'surface'] },
  circle: { logo: ['bc', 'tl'], deco: true, bgs: ['surface', 'background'] },
  split: { logo: ['tl'], deco: false, bgs: ['soft'] },
  dark: { logo: ['tl'], deco: false, bgs: ['ink'] },
  stack: { logo: ['tl'], deco: false, bgs: ['background', 'surface'] },
  versus: { logo: ['tl'], deco: false, bgs: [null] },
  meter: { logo: ['tl'], deco: false, bgs: ['surface', 'background', 'soft'] },
  quote: { logo: ['br', 'tl'], deco: true, bgs: ['soft', 'background'] },
  checklist: { logo: ['tl'], deco: true, bgs: ['surface', 'background'] },
  rules: { logo: ['tl'], deco: false, bgs: ['soft', 'surface'] },
  ages: { logo: ['tl'], deco: false, bgs: ['background', 'surface'] },
  yearLater: { logo: ['bc'], deco: false, bgs: ['background', 'surface'] },
  phone: { logo: ['tl'], deco: false, bgs: ['soft', 'background'] },
  grid: { logo: ['tl'], deco: false, bgs: ['background', 'surface'] },
  stamp: { logo: ['tl'], deco: true, bgs: ['soft', 'background'] },
  coverGiant: { logo: ['tl'], deco: false, bgs: ['soft'] },
  coverArch: { logo: ['tl'], deco: false, bgs: ['background', 'surface'] },
  itemNumber: { logo: ['bl'], deco: false, bgs: ['background'] },
  bold: { logo: ['tl'], deco: false, bgs: [null] },
  pattern: { logo: ['tl'], deco: false, bgs: ['background', 'surface'] },
  chat: { logo: ['tl'], deco: false, bgs: [null] },
  thenNow: { logo: ['tl'], deco: false, bgs: [null] },
  endSave: { logo: ['bc'], deco: false, bgs: [null] },
};
const DECOS = ['SparkleCluster', 'StarScatter', 'HeartTrail', 'Swirl', 'Squiggle', 'SunCorner'];
// Hoeveel recente posts een eigenschap niet mag herhalen (als er genoeg keus is).
const WINDOW = { design: 4, accent: 2, bg: 1, logo: 1, deco: 3 };

const HISTORY = join(SM_DIR, 'content/history.json');

export function loadHistory() {
  return existsSync(HISTORY) ? JSON.parse(readFileSync(HISTORY, 'utf8')) : { items: [] };
}
export function saveHistory(h) {
  h.items.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || a.id.localeCompare(b.id));
  writeFileSync(HISTORY, JSON.stringify(h, null, 2) + '\n');
}

/** Wat een post visueel 'gebruikt': het eerste (beeldbepalende) slide. */
export function lookOf(item) {
  const s = (item.slides ?? item.scenes ?? [])[0] ?? {};
  return { design: s.design ?? 'classic', accent: s.v?.accent ?? null, bg: s.v?.bg ?? null, logo: s.v?.logo ?? null, deco: s.v?.deco ?? null };
}

function seeded(id) {
  let n = parseInt(createHash('sha1').update(id).digest('hex').slice(0, 8), 16);
  return () => ((n = (n * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}
function pickAvoiding(options, recent, rnd, window) {
  const avoid = new Set(recent.slice(-window).filter(Boolean));
  const free = options.filter((o) => !avoid.has(o));
  const pool = free.length ? free : options;
  // Minst recent gebruikte eerst; bij gelijkspel willekeurig (seeded).
  const lastUse = (o) => recent.lastIndexOf(o);
  const sorted = [...pool].sort((a, b) => lastUse(a) - lastUse(b) || rnd() - 0.5);
  const best = sorted.filter((o) => lastUse(o) === lastUse(sorted[0]));
  return best[Math.floor(rnd() * best.length)];
}

/**
 * Kies het uiterlijk voor één post.
 * @param id       unieke id (seed)
 * @param kind     slide-type van het eerste slide (question, dilemma, quote, ...)
 * @param recent   eerdere looks, oudste eerst (history + eerder in deze planrun)
 * @param hint     { accent } voorkeur vanuit de categorie (optioneel)
 */
export function chooseLook(id, kind, recent, hint = {}, force = null) {
  const rnd = seeded(id);
  const designs = Object.entries(DESIGNS).filter(([, d]) => d.kinds.includes(kind)).map(([k]) => k);
  if (!designs.length) return { design: 'classic', v: {} };
  const col = (k) => recent.map((r) => r[k]);
  const design = force ?? pickAvoiding(designs, col('design'), rnd, Math.min(WINDOW.design, designs.length - 1));
  const o = OPTIONS[design];
  const accentPool = hint.accent && !col('accent').slice(-WINDOW.accent).includes(hint.accent) ? [hint.accent] : ACCENTS;
  const accent = pickAvoiding(accentPool, col('accent'), rnd, WINDOW.accent);
  const bgKind = pickAvoiding(o.bgs, col('bgKind'), rnd, WINDOW.bg);
  const bg = bgKind === 'soft' ? `${accent}Soft` : bgKind;
  const logo = pickAvoiding(o.logo, col('logo'), rnd, WINDOW.logo);
  const deco = o.deco ? pickAvoiding(DECOS, col('deco'), rnd, WINDOW.deco) : null;
  const v = { accent, logo };
  if (bg) v.bg = bg;
  if (deco) v.deco = deco;
  return { design, v, look: { design, accent, bg, bgKind, logo, deco } };
}

/** Verschilscore tussen twee looks (0 = identiek); gebruikt door de variatiecheck. */
export function lookDistance(a, b) {
  return ['design', 'accent', 'bg', 'logo'].reduce((n, k) => n + (a[k] !== b[k] ? 1 : 0), 0);
}

/** Controle: geen twee opeenvolgende posts met hetzelfde template of dezelfde achtergrond+accent. */
export function checkVariety(looks) {
  const problems = [];
  for (let i = 1; i < looks.length; i++) {
    const [a, b] = [looks[i - 1], looks[i]];
    if (a.design === b.design && a.design !== 'classic') problems.push(`${b.id}: zelfde template (${b.design}) als ${a.id}`);
    else if (lookDistance(a, b) < 2) problems.push(`${b.id}: lijkt te veel op ${a.id}`);
  }
  return problems;
}
