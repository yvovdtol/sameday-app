// Pakketten voor HANDMATIG plaatsen via de Instagram-app (zolang de Meta-stop geldt, of als de eigenaar dat wil).
// Maakt per item een map output/handmatig/<datum>-<id>/ met de beelden in volgorde, de video, de story,
// en één POST.txt met caption, alt-tekst en stappen. Doet geen enkele netwerkaanroep.
//
// Gebruik:  node social-media/generator/manual.mjs            (alleen goedgekeurde items)
//           node social-media/generator/manual.mjs --all      (ook items die nog op een besluit wachten)
// Na plaatsen: node social-media/generator/queue.mjs "/posted P01"  (dan wordt het nooit automatisch geplaatst)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SM_DIR } from './brand.mjs';
import { loadQueue } from './queue.mjs';

const OUT = join(SM_DIR, 'output');
export const MANUAL_DIR = join(OUT, 'handmatig');
const KIND = { carousel: 'Carrousel', image: 'Foto', reel: 'Reel' };
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8').trim() : '');

/** Waar de bestanden van een item staan (vaste mapstructuur van render.mjs). */
export function itemSource(id) {
  const dir = id.startsWith('R') ? join(OUT, 'reels', id) : id.startsWith('A') ? join(OUT, 'planned', id) : join(OUT, 'posts', id);
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir);
  const slides = files.filter((f) => /^\d{2}-.+\.png$/.test(f)).sort().map((f) => join(dir, f));
  const video = files.find((f) => f.endsWith('.mp4'));
  const storyPng = [join(OUT, 'stories', `${id}-story.png`), join(dir, `${id}-story.png`)].find(existsSync) ?? null;
  return {
    dir,
    slides,
    video: video ? join(dir, video) : null,
    story: storyPng,
    storyNote: storyPng ? read(storyPng.replace(/\.png$/, '.txt')) : '',
    caption: read(join(dir, 'caption.txt')),
    alt: read(join(dir, 'alt.txt')),
  };
}

export function postText(it, src) {
  const L = [];
  L.push(`SameDay – ${it.id} – ${KIND[it.kind] ?? it.kind}${it.story ? ' + Story' : ''}`);
  L.push(`Voorgestelde datum: ${it.date}, rond 16:00 (Nederlandse tijd)`);
  L.push(`Status: ${it.status === 'approved' ? 'goedgekeurd' : 'NOG NIET GOEDGEKEURD: eerst beoordelen'}`);
  L.push('', '== Bestanden ==');
  if (src.video) L.push('- video.mp4 (de Reel)', '- cover.png (omslag; kies in Instagram "Omslag bewerken" → uit camerarol)');
  else L.push(...src.slides.map((s, i) => `- ${String(i + 1).padStart(2, '0')}.png${src.slides.length > 1 ? ` (slide ${i + 1} van ${src.slides.length})` : ''}`));
  if (src.story) L.push('- story.png (Story, apart plaatsen)');
  L.push('', '== Caption (plakken) ==', src.caption || '(geen caption gevonden)');
  if (src.alt) L.push('', '== Alt-tekst (Geavanceerde instellingen → Toegankelijkheid → Alternatieve tekst) ==', src.alt);
  if (src.story) L.push('', '== Story ==', src.storyNote || 'Geen extra sticker nodig.');
  L.push('', '== Stappen in de Instagram-app ==');
  if (src.video) L.push('1. + → Reel → kies video.mp4.', '2. Voeg geen muziek toe, tenzij uit de eigen muziekbibliotheek van Instagram en passend.', '3. Omslag: kies cover.png.');
  else if (src.slides.length > 1) L.push('1. + → Bericht → tik "Meerdere selecteren" → kies de slides in volgorde 01, 02, 03…');
  else L.push('1. + → Bericht → kies 01.png.');
  L.push(
    `${src.video ? 4 : 2}. Laat de uitsnede staan zoals hij is (niet inzoomen) en voeg geen filter toe.`,
    `${src.video ? 5 : 3}. Plak de caption. Voeg geen locatie, personen of tags toe.`,
    `${src.video ? 6 : 4}. Vul de alt-tekst in (indien hierboven gegeven) en tik op Delen.`,
  );
  if (src.story) L.push('Story: + → Verhaal → kies story.png. Plaats hem kort na de post.');
  L.push('', 'Niet doen: boosten/promoten, advertenties, automatisch reageren, kopen van volgers.');
  L.push(`Klaar? Laat het Claude weten met: /posted ${it.id}  (dan wordt dit item nooit automatisch geplaatst)`);
  return L.join('\n') + '\n';
}

export function buildManual({ all = false } = {}) {
  const q = loadQueue();
  const items = Object.values(q.items)
    .filter((i) => i.status === 'approved' || (all && i.status === 'pending'))
    .sort((a, b) => a.date.localeCompare(b.date));
  rmSync(MANUAL_DIR, { recursive: true, force: true });
  mkdirSync(MANUAL_DIR, { recursive: true });
  const rows = [];
  for (const it of items) {
    const src = itemSource(it.id);
    if (!src) { rows.push(`| ${it.date} | ${it.id} | – | ontbreekt: eerst renderen |`); continue; }
    const dir = join(MANUAL_DIR, `${it.date}-${it.id}`);
    mkdirSync(dir, { recursive: true });
    if (src.video) {
      copyFileSync(src.video, join(dir, 'video.mp4'));
      if (src.slides[0]) copyFileSync(src.slides[0], join(dir, 'cover.png'));
      const frames = join(src.dir, 'frames');
      const first = existsSync(frames) && readdirSync(frames).filter((f) => f.endsWith('.png')).sort()[0];
      if (!src.slides[0] && first) copyFileSync(join(frames, first), join(dir, 'cover.png'));
    } else src.slides.forEach((s, i) => copyFileSync(s, join(dir, `${String(i + 1).padStart(2, '0')}.png`)));
    if (src.story) copyFileSync(src.story, join(dir, 'story.png'));
    writeFileSync(join(dir, 'POST.txt'), postText(it, src));
    rows.push(`| ${it.date} | ${it.id} | ${KIND[it.kind] ?? it.kind}${it.story ? ' + Story' : ''} | ${it.status === 'approved' ? 'goedgekeurd' : 'wacht op besluit'} |`);
  }
  writeFileSync(join(MANUAL_DIR, 'OVERZICHT.md'), [
    '# Handmatig plaatsen',
    '',
    'Eén map per dag. Open `POST.txt` in de map: daar staan de caption, de alt-tekst en de stappen.',
    'Plaats alleen goedgekeurde items, maximaal één post per dag. Meld een geplaatst item met `/posted <id>`.',
    '',
    '| Datum | Item | Soort | Status |',
    '|-------|------|-------|--------|',
    ...rows,
    '',
  ].join('\n'));
  return items.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = buildManual({ all: process.argv.includes('--all') });
  console.log(`output/handmatig/: ${n} pakket(ten). Lees OVERZICHT.md.`);
}
