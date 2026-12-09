/**
 * Brand Kit generator: writes brand/ and the question library in docs/ from
 * the app's own source, so the kit always matches the app exactly.
 *
 *   npm run brand:build   regenerate after a style, icon or question change
 *   npm run brand:check   fail when brand/ or docs/content is out of date
 *
 * Source of truth stays in the app: src/theme/tokens.ts, AppText variants,
 * src/components/icons (pictograms + doodles), src/components/Logo.tsx,
 * src/content (questions, holidays) and the dictionaries. Never edit the
 * generated files by hand.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { colors, fonts, radii, shadows, spacing } from '@/theme/tokens';
import { VARIANTS } from '@/components/ui/AppText';
import { ICON_GROUPS, ICON_NAMES, ICON_STROKE, SameDayIcon, SPOT_TONES } from '@/components/icons/SameDayIcon';
import * as Doodles from '@/components/icons/Doodles';
import { LogoMark } from '@/components/Logo';
import { AVATAR_GROUPS } from '@/components/avatars/library';
import { QUESTION_CATALOG, QUESTION_TEXTS } from '@/content/questions';
import { HOLIDAYS, holidayNameKey } from '@/content/holidays';
import { de } from '@/i18n/dictionaries/de';
import { en } from '@/i18n/dictionaries/en';
import { es } from '@/i18n/dictionaries/es';
import { fr } from '@/i18n/dictionaries/fr';
import { it } from '@/i18n/dictionaries/it';
import { nl } from '@/i18n/dictionaries/nl';
import { pt } from '@/i18n/dictionaries/pt';
import { tr } from '@/i18n/dictionaries/tr';

const ROOT = path.resolve(import.meta.dirname, '../..');
const CHECK = process.argv.includes('--check');
const LOCALES = ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const;
const DICTS = { nl, en, de, fr, es, it, pt, tr } as Record<(typeof LOCALES)[number], any>;

const files = new Map<string, string | Buffer>();
const put = (rel: string, content: string | Buffer) => files.set(rel, content);
const json = (v: unknown) => JSON.stringify(v, null, 2) + '\n';
const svg = (el: any) => renderToStaticMarkup(el) + '\n';
const HEADER = 'Gegenereerd door scripts/brand/build.mts – niet met de hand aanpassen (npm run brand:build).';

// ---------------------------------------------------------------- tokens
const FONT_FILES: Record<string, { family: string; weight: number; style: string; file: string }> = {};
for (const [role, name] of Object.entries(fonts)) {
  const m = /^(\w+?)_(\d{3})(\w+?)(_Italic)?$/.exec(name)!;
  const [, family, weight, , italic] = m;
  const dir = `${weight}${m[3]}${italic ?? ''}`;
  FONT_FILES[role] = {
    family,
    weight: Number(weight),
    style: italic ? 'italic' : 'normal',
    file: `node_modules/@expo-google-fonts/${family.toLowerCase()}/${dir}/${name}.ttf`,
  };
}
const typography = Object.fromEntries(
  Object.entries(VARIANTS).map(([k, v]) => {
    const { fontFamily, ...rest } = v as Record<string, unknown>;
    const role = Object.entries(fonts).find(([, f]) => f === fontFamily)?.[0];
    return [k, { fontRole: role, ...FONT_FILES[role!], ...rest, file: undefined }];
  }),
);
const tokens = {
  $comment: HEADER,
  name: 'SameDay',
  slogan: 'Same table. Same question. A little older.',
  colors,
  iconSpotColors: SPOT_TONES,
  spacing,
  radii,
  shadows,
  fonts: FONT_FILES,
  typography,
  icon: { grid: 24, stroke: ICON_STROKE, lineColor: colors.ink, spotOffset: { x: 0.7, y: 0.8 }, variants: ['line', 'duo'] },
  shareCard: { width: 1080, height: 1920, ratio: '9:16', background: colors.background, ink: colors.ink, accent: colors.terracotta },
};
put('brand/tokens.json', json(tokens));

const css = [`/* ${HEADER} */`, ':root {'];
for (const [k, v] of Object.entries(colors)) css.push(`  --sd-color-${k}: ${v};`);
for (const [k, v] of Object.entries(SPOT_TONES)) css.push(`  --sd-spot-${k}: ${v};`);
for (const [k, v] of Object.entries(spacing)) css.push(`  --sd-space-${k}: ${v}px;`);
for (const [k, v] of Object.entries(radii)) css.push(`  --sd-radius-${k}: ${v}px;`);
css.push(`  --sd-font-display: 'Fraunces', Georgia, serif;`, `  --sd-font-body: 'Inter', system-ui, sans-serif;`, '}');
for (const f of Object.values(FONT_FILES)) {
  css.push(`@font-face { font-family: '${f.family}'; font-weight: ${f.weight}; font-style: ${f.style}; src: url('../${f.file}') format('truetype'); }`);
}
put('brand/tokens.css', css.join('\n') + '\n');

// ---------------------------------------------------------------- pictograms
const avatarNames = new Set(Object.values(AVATAR_GROUPS).flat() as string[]);
const iconIndex = [];
for (const [group, set] of Object.entries(ICON_GROUPS)) {
  for (const [name, glyph] of Object.entries(set as Record<string, { tone: string }>)) {
    for (const variant of ['line', 'duo'] as const) {
      put(`brand/icons/${variant}/${name}.svg`, svg(h(SameDayIcon, { name: name as any, size: 24, variant })));
    }
    iconIndex.push({ name, group, tone: glyph.tone, avatar: avatarNames.has(name) });
  }
}
put('brand/icons/index.json', json({ $comment: HEADER, count: iconIndex.length, icons: iconIndex }));

// ---------------------------------------------------------------- doodles & logo
const doodleNames = Object.keys(Doodles).filter((k) => /^[A-Z]/.test(k) && typeof (Doodles as any)[k] === 'function');
for (const name of doodleNames) put(`brand/doodles/${name}.svg`, svg(h((Doodles as any)[name], {})));
put('brand/logo/sameday-mark.svg', svg(h(LogoMark, { size: 512 })));
for (const f of ['icon.png', 'splash-icon.png', 'android-icon-foreground.png', 'android-icon-background.png']) {
  put(`brand/logo/${f}`, readFileSync(path.join(ROOT, 'assets', f)));
}

// ---------------------------------------------------------------- overview sheet
const cell = (label: string, inner: string, w = 76) =>
  `<figure style="width:${w}px;margin:0;text-align:center"><div style="background:${colors.surface};border-radius:14px;padding:10px;display:flex;justify-content:center;align-items:center;min-height:44px">${inner}</div><figcaption>${label}</figcaption></figure>`;
let sheet = `<!doctype html><meta charset="utf-8"><title>SameDay Brand Kit</title><!-- ${HEADER} -->
<link rel="stylesheet" href="tokens.css">
<style>body{background:var(--sd-color-background);color:var(--sd-color-ink);font-family:var(--sd-font-body);padding:32px;margin:0}
h1{font-family:var(--sd-font-display);font-weight:500;font-size:44px;margin:0}h2{font:600 12px var(--sd-font-body);letter-spacing:1.4px;text-transform:uppercase;color:var(--sd-color-terracotta);margin:28px 0 10px}
.row{display:flex;flex-wrap:wrap;gap:8px}figcaption{font-size:11px;color:var(--sd-color-inkMuted);margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
svg{max-width:100%;height:auto}</style>
<h1>SameDay</h1><p style="font-family:var(--sd-font-display);font-style:italic">${tokens.slogan}</p>`;
sheet += `<h2>Logo</h2><div class="row">${cell('sameday-mark', svg(h(LogoMark, { size: 96 })), 140)}</div>`;
sheet += `<h2>Kleuren</h2><div class="row">${Object.entries(colors)
  .map(([k, v]) => cell(`${k}<br>${v}`, `<div style="width:56px;height:40px;border-radius:10px;background:${v};border:1px solid ${colors.line}"></div>`, 96))
  .join('')}</div>`;
sheet += `<h2>Typografie</h2>${Object.entries(typography)
  .map(([k, v]: [string, any]) => `<p style="font-family:'${v.family}';font-weight:${v.weight};font-style:${v.style};font-size:${v.fontSize}px;line-height:${v.lineHeight}px;margin:6px 0;${v.textTransform ? 'text-transform:uppercase;letter-spacing:1.4px' : ''}">${k} · ${v.family} ${v.weight} · ${v.fontSize}/${v.lineHeight}</p>`)
  .join('')}`;
for (const [group, set] of Object.entries(ICON_GROUPS)) {
  sheet += `<h2>Pictogrammen · ${group} · ${Object.keys(set).length}</h2><div class="row">${Object.keys(set)
    .map((n) => cell(n, svg(h(SameDayIcon, { name: n as any, size: 36, variant: 'duo' }))))
    .join('')}</div>`;
}
sheet += `<h2>Doodles</h2><div class="row">${doodleNames.map((n) => cell(n, svg(h((Doodles as any)[n], {})), 220)).join('')}</div>`;
put('brand/overview.html', sheet + '\n');

// ---------------------------------------------------------------- content
const categoryIds = [...new Set(QUESTION_CATALOG.map((q) => q.category))];
const categories = categoryIds.map((id) => ({
  id,
  name: Object.fromEntries(LOCALES.map((l) => [l, DICTS[l].categories[id]])),
  description: Object.fromEntries(LOCALES.map((l) => [l, DICTS[l].categoryInfo[id]])),
}));
const questions = QUESTION_CATALOG.map((q) => ({
  id: q.id,
  category: q.category,
  minAge: q.minAge,
  dayQuestion: !!q.holiday,
  followUpMinAges: q.followUps ?? [],
  text: Object.fromEntries(LOCALES.map((l) => [l, QUESTION_TEXTS[l][q.id]?.t ?? null])),
  young: Object.fromEntries(LOCALES.map((l) => [l, QUESTION_TEXTS[l][q.id]?.y ?? null])),
  followUps: Object.fromEntries(LOCALES.map((l) => [l, QUESTION_TEXTS[l][q.id]?.f ?? []])),
}));
const holidays = HOLIDAYS.map((x: any) => ({
  id: x.id,
  name: Object.fromEntries(LOCALES.map((l) => [l, DICTS[l].holidays[holidayNameKey(x)] ?? null])),
  questionId: x.questionId,
  countries: x.countries ?? 'all',
  tradition: x.tradition ?? null,
}));
put('docs/content/questions.json', json({ $comment: HEADER, locales: LOCALES, categories, questions, holidays }));

const md = [`# Vragenbibliotheek`, '', `> ${HEADER}`, '', `${questions.length} vragen in ${categories.length} categorieën, elk in ${LOCALES.length} talen (${LOCALES.join(', ')}). Alle talen en vervolgvragen staan in \`docs/content/questions.json\`. Hieronder de Nederlandse tekst.`, ''];
md.push('Legenda: *jong* = eenvoudiger formulering voor jonge kinderen; *vanaf* = minimumleeftijd van de jongste aan tafel; *dag* = vraag voor een feestdag of bijzondere dag.', '');
for (const c of categories) {
  const qs = questions.filter((q) => q.category === c.id);
  md.push(`## ${c.name.nl} (\`${c.id}\`, ${qs.length})`, '', `_${c.description.nl}_`, '');
  for (const q of qs) {
    md.push(`- **${q.text.nl}** \`${q.id}\` · vanaf ${q.minAge}${q.dayQuestion ? ' · dag' : ''}`);
    if (q.young.nl) md.push(`  - jong: ${q.young.nl}`);
    q.followUps.nl.forEach((f: string, i: number) => md.push(`  - vervolg (${q.followUpMinAges[i]}+): ${f}`));
  }
  md.push('');
}
put('docs/VRAGENBIBLIOTHEEK.md', md.join('\n'));

put(
  'brand/manifest.json',
  json({
    $comment: HEADER,
    counts: { colors: Object.keys(colors).length, icons: iconIndex.length, doodles: doodleNames.length, questions: questions.length, categories: categories.length, locales: LOCALES.length },
    sources: ['src/theme/tokens.ts', 'src/components/ui/AppText.tsx', 'src/components/icons/', 'src/components/Logo.tsx', 'src/components/avatars/library.ts', 'src/content/', 'src/i18n/dictionaries/', 'assets/'],
  }),
);

// ---------------------------------------------------------------- write or check
const GENERATED_DIRS = ['brand/icons', 'brand/doodles', 'brand/logo'];
const stale: string[] = [];
for (const [rel, content] of files) {
  const abs = path.join(ROOT, rel);
  const same = existsSync(abs) && Buffer.compare(readFileSync(abs), Buffer.from(content)) === 0;
  if (same) continue;
  if (CHECK) stale.push(rel);
  else {
    mkdirSync(path.dirname(abs), { recursive: true });
    if (Buffer.isBuffer(content)) writeFileSync(abs, content);
    else writeFileSync(abs, content, 'utf8');
  }
}
// Files that are no longer generated (a removed icon) disappear too.
for (const dir of GENERATED_DIRS) {
  const walk = (d: string): string[] =>
    existsSync(path.join(ROOT, d))
      ? readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]))
      : [];
  for (const rel of walk(dir)) {
    if (files.has(rel)) continue;
    if (CHECK) stale.push(`${rel} (verouderd)`);
    else rmSync(path.join(ROOT, rel));
  }
}
if (CHECK) {
  if (stale.length) {
    console.error(`Brand Kit is niet actueel (${stale.length} bestanden). Draai: npm run brand:build\n` + stale.slice(0, 20).join('\n'));
    process.exit(1);
  }
  console.log(`Brand Kit actueel: ${iconIndex.length} pictogrammen, ${doodleNames.length} doodles, ${questions.length} vragen.`);
} else {
  console.log(`Brand Kit bijgewerkt: ${files.size} bestanden (${iconIndex.length} pictogrammen, ${doodleNames.length} doodles, ${questions.length} vragen).`);
}
