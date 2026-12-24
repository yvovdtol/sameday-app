// Publicatiepakketten voor HANDMATIG plaatsen via de Instagram-app (zolang de Meta-stop geldt, of als de eigenaar dat wil).
// Eén map per dag: output/handmatig/<datum>-<id>/ met de beelden of video, de Story van die dag en één POST.txt
// met tijd, caption, hashtags, alt-tekst, audiosuggestie en stappen. Doet geen enkele netwerkaanroep.
//
// Gebruik:  node social-media/generator/manual.mjs                    (alle goedgekeurde items)
//           node social-media/generator/manual.mjs --all              (ook items die nog op een besluit wachten)
//           node social-media/generator/manual.mjs --date 2026-12-12  (alleen het pakket van die dag, ook als het nog wacht)
// Na plaatsen: node social-media/generator/queue.mjs "/posted P01"  (dan wordt het nooit automatisch geplaatst)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SM_DIR } from './brand.mjs';
import { loadQueue } from './queue.mjs';

const OUT = join(SM_DIR, 'output');
export const MANUAL_DIR = join(OUT, 'handmatig');
const KIND = { carousel: 'Carrousel', image: 'Foto', reel: 'Reel', story: 'Story' };
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8').trim() : '');
const readJson = (f, d) => (existsSync(join(SM_DIR, 'content', f)) ? JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8')) : d);

/** Waar de bestanden van een item staan (vaste mapstructuur van render.mjs). */
export function itemSource(id) {
  const dir = id.startsWith('R') ? join(OUT, 'reels', id) : id.startsWith('A') ? join(OUT, 'planned', id) : join(OUT, 'posts', id);
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir);
  const slides = files.filter((f) => /^\d{2}-.+\.png$/.test(f)).sort().map((f) => join(dir, f));
  const video = files.find((f) => f.endsWith('.mp4'));
  const storyPng = [join(OUT, 'stories', `${id}-story.png`), join(dir, `${id}-story.png`)].find(existsSync) ?? null;
  const caption = read(join(dir, 'caption.txt'));
  const parts = caption.split('\n\n');
  const hashtags = /^#/.test(parts.at(-1) ?? '') ? parts.at(-1) : '';
  return {
    dir,
    slides,
    video: video ? join(dir, video) : null,
    story: storyPng,
    storyNote: storyPng ? read(storyPng.replace(/\.png$/, '.txt')) : '',
    caption,
    hashtags,
    alt: read(join(dir, 'alt.txt')),
  };
}

/** '15:00Z' op een datum → '16:00' in Amsterdam (zomer- en wintertijd goed). */
export function localTime(date, time) {
  if (!time) return '16:00';
  const d = new Date(`${date}T${time.replace('Z', '')}:00Z`);
  return new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }).format(d);
}

function specs() {
  const planned = readJson('planned.json', { posts: [], reels: [] });
  return new Map([...readJson('posts.json', { posts: [] }).posts, ...readJson('reels.json', { reels: [] }).reels, ...planned.posts, ...planned.reels].map((x) => [x.id, x]));
}
function calendarDay(date) {
  return readJson('calendar.json', { days: [] }).days.find((d) => d.date === date && d.kind !== 'story') ?? null;
}

const STATUS = (s) => (s === 'approved' ? 'goedgekeurd' : s === 'published' ? 'al geplaatst' : 'NOG NIET GOEDGEKEURD: eerst beoordelen');

/**
 * Tekst van het pakket. it = wachtrij-item; src = itemSource(it.id); extra = { day, spec, story: { id, status, src } }.
 */
export function postText(it, src, extra = {}) {
  const { day = null, spec = null, story = null } = extra;
  const isReel = !!src.video;
  const st = story?.src ?? (src.story ? src : null);
  const L = [];
  L.push(`SameDay – ${it.date} – ${it.id} – ${KIND[it.kind] ?? it.kind} + Story`);
  L.push(`Status: ${STATUS(it.status)}`);
  if (story && story.id !== it.id) L.push(`Story: ${story.id} (${STATUS(story.status)})`);
  L.push('', '== Aanbevolen tijden (Nederlandse tijd) ==');
  L.push(`- ${isReel ? 'Reel' : 'Carrousel'}: ${localTime(it.date, it.time ?? day?.time)}`);
  L.push(`- Story: ${localTime(it.date, day?.storyTime ?? '16:00Z')}, en deel de post zelf ook in je Story zodra hij live staat`);
  L.push('  (Startwaarden. We stellen ze bij op basis van Insights en de groeibriefing van maandag.)');
  L.push('', '== Bestanden ==');
  if (isReel) L.push('- video.mp4 (de Reel, met animaties, zonder muziek)', '- cover.png (omslag)');
  else L.push(...src.slides.map((s, i) => `- ${String(i + 1).padStart(2, '0')}.png${src.slides.length > 1 ? ` (slide ${i + 1} van ${src.slides.length})` : ''}`));
  if (st?.story) L.push('- story.png (de Story van vandaag)');
  if (spec?.hook && isReel) L.push('', '== Openingszin (staat al in beeld) ==', spec.hook);
  L.push('', '== Caption (plakken, inclusief hashtags) ==', src.caption || '(geen caption gevonden)');
  if (src.hashtags) L.push('', '== Hashtags (staan al onder de caption) ==', src.hashtags);
  if (src.alt) L.push('', '== Alt-tekst (Geavanceerde instellingen → Toegankelijkheid → Alternatieve tekst) ==', src.alt);
  if (isReel) L.push('', '== Audio (suggestie) ==', spec?.audio ?? 'Rustige instrumentale muziek uit de muziekbibliotheek van Instagram, volume laag.');
  if (st?.story) L.push('', '== Story ==', st.storyNote || 'Geen extra sticker nodig.');
  L.push('', '== Stappen in de Instagram-app ==');
  if (isReel) {
    L.push('1. + → Reel → kies video.mp4.', '2. Audio: tik op het muzieksymbool en kies een nummer volgens de suggestie hierboven. Zet het volume laag. Geen voice-over met AI-stem.', '3. Omslag: "Omslag bewerken" → "Toevoegen uit camerarol" → cover.png.');
  } else if (src.slides.length > 1) L.push('1. + → Bericht → tik "Meerdere selecteren" → kies de slides in volgorde 01, 02, 03…');
  else L.push('1. + → Bericht → kies 01.png.');
  const n = isReel ? 4 : 2;
  L.push(
    `${n}. Laat de uitsnede staan zoals hij is (niet inzoomen) en voeg geen filter toe.`,
    `${n + 1}. Plak de caption. Voeg geen locatie, personen of tags toe.`,
    `${n + 2}. Vul de alt-tekst in (indien hierboven gegeven) en tik op Delen.`,
  );
  if (st?.story) L.push('Story: + → Verhaal → kies story.png → voeg de sticker toe die hierboven staat.');
  L.push('Daarna: open de post → vliegtuigje → "Voeg toe aan je verhaal". Zo zien je volgers hem ook in Stories.');
  L.push('Reageer de eerste uren zelf (met de hand) op reacties. Ik kan antwoorden voorbereiden.');
  L.push('', 'Niet doen: boosten of promoten, advertenties, automatisch reageren of volgen, volgers kopen.');
  L.push(`Klaar? Laat het Claude weten met: /posted ${it.id}${story && story.id !== it.id ? ` (en /posted ${story.id} voor de Story)` : ''}`);
  return L.join('\n') + '\n';
}

function writePackage(it, q, S) {
  const src = itemSource(it.id);
  if (!src) return { row: `| ${it.date} | ${it.id} | – | ontbreekt: eerst renderen |` };
  const day = calendarDay(it.date);
  const storyId = day?.storyId && day.storyId !== it.id ? day.storyId : it.id;
  const story = { id: storyId, status: q.items[storyId]?.status ?? it.status, src: storyId === it.id ? src : itemSource(storyId) };
  const dir = join(MANUAL_DIR, `${it.date}-${it.id}`);
  mkdirSync(dir, { recursive: true });
  if (src.video) {
    copyFileSync(src.video, join(dir, 'video.mp4'));
    const frames = join(src.dir, 'frames');
    const all = existsSync(frames) ? readdirSync(frames).filter((f) => f.endsWith('.png')).sort() : [];
    const spec = S.get(it.id);
    const cover = all[Math.min((spec?.cover ?? 1) - 1, all.length - 1)] ?? all[0];
    const ownCover = join(src.dir, 'cover.png');
    if (existsSync(ownCover)) copyFileSync(ownCover, join(dir, 'cover.png'));
    else if (src.slides[0]) copyFileSync(src.slides[0], join(dir, 'cover.png'));
    else if (cover) copyFileSync(join(frames, cover), join(dir, 'cover.png'));
  } else src.slides.forEach((s, i) => copyFileSync(s, join(dir, `${String(i + 1).padStart(2, '0')}.png`)));
  if (story.src?.story) copyFileSync(story.src.story, join(dir, 'story.png'));
  writeFileSync(join(dir, 'POST.txt'), postText(it, src, { day, spec: S.get(it.id), story }));
  return { dir, row: `| ${it.date} | ${localTime(it.date, it.time)} | ${it.id} | ${KIND[it.kind] ?? it.kind} + Story${storyId !== it.id ? ` (${storyId})` : ''} | ${STATUS(it.status)} |` };
}

export function buildManual({ all = false, date = null } = {}) {
  const q = loadQueue();
  const S = specs();
  const feed = Object.values(q.items).filter((i) => i.slot !== 'story');
  const items = (date ? feed.filter((i) => i.date === date && ['approved', 'pending', 'published'].includes(i.status))
    : feed.filter((i) => i.status === 'approved' || (all && i.status === 'pending'))).sort((a, b) => a.date.localeCompare(b.date));
  if (!date) rmSync(MANUAL_DIR, { recursive: true, force: true });
  mkdirSync(MANUAL_DIR, { recursive: true });
  const res = items.map((it) => writePackage(it, q, S));
  if (!date) writeFileSync(join(MANUAL_DIR, 'OVERZICHT.md'), [
    '# Handmatig plaatsen',
    '',
    'Eén map per dag. Open `POST.txt` in de map: daar staan de tijden, caption, hashtags, alt-tekst, audio en stappen.',
    'Ritme: 4 Reels en 3 carrousels per week, elke dag een Story. Plaats alleen goedgekeurde items. Meld een geplaatst item met `/posted <id>`.',
    '',
    '| Datum | Tijd | Item | Soort | Status |',
    '|-------|------|------|-------|--------|',
    ...res.map((r) => r.row),
    '',
  ].join('\n'));
  return res;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--date');
  const date = i > -1 ? process.argv[i + 1] : null;
  const res = buildManual({ all: process.argv.includes('--all'), date });
  console.log(date ? res.map((r) => r.dir ?? r.row).join('\n') || `Geen item op ${date}.` : `output/handmatig/: ${res.length} pakket(ten). Lees OVERZICHT.md.`);
}
