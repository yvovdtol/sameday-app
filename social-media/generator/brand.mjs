// Leest de Brand Kit en de vragenbibliotheek. Alleen-lezen: alles komt uit brand/ en docs/content/.
// Er staan hier bewust geen kleurcodes: kleuren komen uitsluitend uit brand/tokens.json / tokens.css.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SM_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = resolve(SM_DIR, '..');
const BRAND = join(ROOT, 'brand');

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

export const tokens = readJson(join(BRAND, 'tokens.json'));
export const library = readJson(join(ROOT, 'docs/content/questions.json'));
export const iconIndex = readJson(join(BRAND, 'icons/index.json'));

/** Vingerafdruk van de gebruikte Brand Kit, om verouderde output te herkennen. */
export function brandFingerprint() {
  const h = createHash('sha256');
  for (const f of ['brand/tokens.json', 'brand/icons/index.json', 'brand/logo/manifest.json', 'docs/content/questions.json']) {
    h.update(readFileSync(join(ROOT, f)));
  }
  return h.digest('hex').slice(0, 16);
}

/**
 * CSS-variabelen uit tokens.css plus @font-face met de fontbestanden ingebed (data-URI).
 * Niet via file://: Chromium weigert dat op een pagina uit setContent, en valt dan stil terug op Times.
 */
let cssCache = null;
export function brandCss() {
  if (cssCache) return cssCache;
  const css = readFileSync(join(BRAND, 'tokens.css'), 'utf8');
  const root = css.match(/:root\s*\{[\s\S]*?\}/)[0];
  const faces = Object.values(tokens.fonts)
    .map((f) => {
      const file = join(ROOT, f.file);
      if (!existsSync(file)) {
        throw new Error(`Lettertype ontbreekt: ${f.file}. Draai eenmalig 'npm ci' in de hoofdmap.`);
      }
      return `@font-face { font-family: '${f.family}'; font-weight: ${f.weight}; font-style: ${f.style}; src: url('data:font/ttf;base64,${readFileSync(file).toString('base64')}') format('truetype'); }`;
    })
    .join('\n');
  return (cssCache = `${root}\n${faces}`);
}

/** Draait in de pagina: laadt elk lettertype van de Brand Kit en meldt wat ontbreekt (leeg = goed). */
export const missingFonts = async () => {
  const faces = [...document.fonts];
  await Promise.all(faces.map((f) => f.load().catch(() => null)));
  await document.fonts.ready;
  return faces.length ? faces.filter((f) => f.status !== 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`) : ['geen @font-face gevonden'];
};

const svgCache = new Map();
function loadSvg(path) {
  if (!svgCache.has(path)) {
    if (!existsSync(path)) throw new Error(`Niet in de Brand Kit: ${path.replace(ROOT + '/', '')}`);
    svgCache.set(path, readFileSync(path, 'utf8'));
  }
  return svgCache.get(path);
}

/** Schaalt een SVG in zijn geheel (lijndikte schaalt mee, zoals de Brand Kit voorschrijft). */
function sized(svg, width, height) {
  return svg.replace(/<svg([^>]*?)width="[^"]*"\s+height="[^"]*"/, `<svg$1width="${width}" height="${height}"`);
}

export function icon(name, size, variant = 'duo') {
  return sized(loadSvg(join(BRAND, 'icons', variant, `${name}.svg`)), size, size);
}

export function doodle(name, scale = 1) {
  const svg = loadSvg(join(BRAND, 'doodles', `${name}.svg`));
  const [, w, h] = svg.match(/width="([\d.]+)"\s+height="([\d.]+)"/);
  return sized(svg, +w * scale, +h * scale);
}

/**
 * Het officiële logo, altijd als bestand uit brand/logo/svg/ (nooit zelf het woordmerk zetten).
 * vorm: full | name | horizontal | mark; kleur: on-light (standaard) | on-dark | mono-dark | mono-light | ...-bg.
 * Geef width óf height; de verhouding blijft altijd behouden (niet uitrekken).
 */
export const LOGO_MIN = tokens.logo.minimumSize;
export function logo(variant, { width, height }) {
  const svg = loadSvg(join(BRAND, 'logo/svg', `sameday-${variant}.svg`));
  const [, w, h] = svg.match(/width="([\d.]+)"\s+height="([\d.]+)"/);
  const ratio = +w / +h;
  const W = width ?? height * ratio;
  const H = height ?? width / ratio;
  const form = variant.split('-')[0];
  const min = form === 'mark' ? LOGO_MIN.markPx : form === 'full' ? LOGO_MIN.lockupWithSloganWidthPx : LOGO_MIN.lockupWidthPx;
  if (W < min) throw new Error(`Logo ${variant} te klein (${Math.round(W)} px, minimaal ${min}); zie brand/README.md → Logo`);
  return sized(svg, +W.toFixed(2), +H.toFixed(2));
}

/** Pad naar een logo-PNG uit de Brand Kit (bijv. de Instagram-profielfoto). */
export function logoPng(name) {
  const p = join(BRAND, 'logo/png', `${name}.png`);
  if (!existsSync(p)) throw new Error(`Niet in de Brand Kit: brand/logo/png/${name}.png`);
  return p;
}

// ---- Vragen ---------------------------------------------------------------

const byId = new Map(library.questions.map((q) => [q.id, q]));
const categories = new Map(library.categories.map((c) => [c.id, c]));

export function question(id) {
  const q = byId.get(id);
  if (!q) throw new Error(`Vraag '${id}' staat niet in docs/content/questions.json`);
  return q;
}

export function category(id) {
  return categories.get(id);
}

/** Eén accentkleur per categorie: zo krijgt het profielraster een rustig ritme. */
export const CATEGORY_STYLE = {
  gratitude: { accent: 'ochre', icon: 'gratitude' },
  feelings: { accent: 'rose', icon: 'feelings' },
  dreams: { accent: 'plum', icon: 'dreams' },
  family: { accent: 'terracotta', icon: 'family' },
  imagination: { accent: 'plum', icon: 'wand' },
  values: { accent: 'sage', icon: 'heart' },
  memories: { accent: 'terracotta', icon: 'journal' },
  future: { accent: 'sky', icon: 'sunrise' },
  humor: { accent: 'ochre', icon: 'laugh' },
  dilemmas: { accent: 'sky', icon: 'compare' },
  favorites: { accent: 'rose', icon: 'star' },
  knowing: { accent: 'sage', icon: 'hug' },
  world: { accent: 'sky', icon: 'globe' },
  statements: { accent: 'ochre', icon: 'chat' },
  holidays: { accent: 'ochre', icon: 'fireworks' },
  special: { accent: 'terracotta', icon: 'cake' },
};

export const ACCENTS = ['terracotta', 'ochre', 'sage', 'sky', 'rose', 'plum'];
