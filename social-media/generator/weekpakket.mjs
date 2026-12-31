#!/usr/bin/env node
// Weekpakket (vast ritme: elke donderdag): alles wat de eigenaar zelf plaatst, in één keer.
// - Reeldag: de Reel. Carrouseldag: alleen de Story met sticker (de carrousel gaat automatisch).
// - Schrijft per handeling platte bestanden met datum, één OVERZICHT.md en agenda.ics (herinnering op de telefoon
//   met de caption erin, zodat het ook werkt als Claude er die dag niet is).
// Alleen goedgekeurde items. Geen enkele netwerkaanroep.
// Gebruik: node social-media/generator/weekpakket.mjs --from 2026-12-31 [--to 2027-01-08] [--out map]
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SM_DIR } from './brand.mjs';
import { itemSource, localTime } from './manual.mjs';
import { LOCKED } from './queue.mjs';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const add = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const read = (f) => JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8'));
const from = arg('--from', new Date().toISOString().slice(0, 10));
const to = arg('--to', add(from, 8)); // één dag langer dan een week: reserve als het volgende pakket later komt
const out = resolve(arg('--out', join(SM_DIR, 'output/handmatig', `week-${from}`)));
const planned = read('planned.json');
const specs = new Map([...read('posts.json').posts, ...read('reels.json').reels, ...planned.posts, ...planned.reels].map((x) => [x.id, x]));
const queue = read('queue.json').items;
// Doorgeschoven Reel die nog niet geplaatst is: `manualDate` in schedule.json is de nieuwe plaatsdag (naast de post van die dag).
const moved = new Map(read('schedule.json').items.filter((x) => x.manualDate && queue[x.id]?.status === 'approved').map((x) => [x.id, x.manualDate]));
const days = read('calendar.json').days.map((d) => (moved.has(d.id) ? { ...d, date: moved.get(d.id) } : d))
  .filter((d) => d.date >= from && d.date <= to).sort((a, b) => a.date.localeCompare(b.date));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const dayName = (d) => new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** RFC 5545: regels van hooguit 75 bytes, vervolgregels beginnen met een spatie. */
const fold = (line) => {
  const parts = [];
  let cur = '';
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > (parts.length ? 74 : 75)) { parts.push(cur); cur = ''; }
    cur += ch;
  }
  return [...parts, cur].join('\r\n ');
};
const stamp = (date, time) => `${date.replace(/-/g, '')}T${time.replace(':', '').replace('Z', '')}00Z`;

const md = [`# Weekpakket ${dayName(from)} t/m ${dayName(to)}`, ''];
const events = [];
const skipped = [];
const automatic = [];
for (const d of days) {
  const status = queue[d.id]?.status;
  if (!['approved', 'published'].includes(status)) { skipped.push(`${d.date} ${d.id}`); continue; }
  const src = itemSource(d.id);
  if (!src) throw new Error(`${d.id}: eerst renderen`);
  const reel = d.kind === 'reel';
  if (reel && status === 'published') continue;
  const files = [];
  const put = (p, suffix) => { if (!p || !existsSync(p)) throw new Error(`${d.id}: ${suffix} ontbreekt`); const n = `${d.date}-${suffix}`; copyFileSync(p, join(out, n)); files.push(n); };
  let body;
  if (reel) {
    put(src.video, 'reel.mp4');
    put(join(src.dir, 'cover.png'), 'omslag.png');
    const audio = specs.get(d.id)?.audio?.split(' Kies alleen')[0] ?? 'Rustig instrumentaal.';
    body = `Reel plaatsen: ${files[0]}\nOmslag: ${files[1]}\nMuziek: ${audio}\nDaarna: vliegtuigje, "Voeg toe aan je verhaal".\n\nCAPTION\n${src.caption}`;
  } else {
    // Staat er een goedgekeurde campagne-Story op deze dag? Die gaat vanzelf; dan hoeft de eigenaar niets te plaatsen.
    if (LOCKED.has(queue[`S${d.date.slice(2).replace(/-/g, '')}`]?.status)) { automatic.push(`${dayName(d.date)}: carrousel ${d.id} en de vraag van de dag`); continue; }
    put(src.story, 'story.png');
    const sticker = src.storyNote.split(' Deel daarnaast')[0];
    body = `Story plaatsen: ${files[0]}\n${sticker}\nDe carrousel gaat tussen 16:00 en 17:00 automatisch, die hoef je niet te plaatsen.`;
  }
  const time = reel ? d.time : d.storyTime;
  const title = `SameDay: ${reel ? 'Reel' : 'Story'} plaatsen`;
  md.push(`## ${dayName(d.date)}, ${localTime(d.date, time)}: ${reel ? 'Reel' : 'Story'} (${d.id})`, '', body, '');
  events.push(['BEGIN:VEVENT', `UID:${d.id}-${d.date}@sameday-social`, `DTSTAMP:${stamp(from, '08:00Z')}`, `DTSTART:${stamp(d.date, time)}`, 'DURATION:PT10M',
    `SUMMARY:${title}`, `DESCRIPTION:${icsText(body)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].map(fold).join('\r\n'));
}
if (automatic.length) md.push('## Gaat vanzelf, niets te doen', '', ...automatic.map((a) => `- ${a}`), '');
if (skipped.length) md.push(`Nog niet goedgekeurd, dus niet in dit pakket: ${skipped.join(', ')}.`, '');
writeFileSync(join(out, 'OVERZICHT.md'), md.join('\n'));
writeFileSync(join(out, 'agenda.ics'), ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SameDay//Weekpakket//NL', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR', ''].join('\r\n'));
console.log(`${out}: ${events.length} handelingen${skipped.length ? `; niet goedgekeurd: ${skipped.join(', ')}` : ''}`);
