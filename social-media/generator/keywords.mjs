// Zoekwoorden in captions (besluit eigenaar 12 december 2026).
// Instagram doorzoekt steeds meer de tekst van captions. Elke caption krijgt daarom een gewone zin met zoektermen,
// passend bij de pijler, vóór de hashtags. Wat op 12 december al goedgekeurd of geplaatst was, blijft ongewijzigd (content/keywords-exempt.json).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SM_DIR } from './brand.mjs';

// Items die al goedgekeurd of geplaatst waren toen dit werd ingevoerd, houden hun caption zonder zoekzin.
const EXEMPT_FILE = join(SM_DIR, 'content/keywords-exempt.json');
const EXEMPT = new Set(existsSync(EXEMPT_FILE) ? JSON.parse(readFileSync(EXEMPT_FILE, 'utf8')).ids : []);

const LINES = {
  conversation: [
    'Dinner table conversation starters for families with kids of all ages.',
    'Family dinner questions to get everyone talking, from toddlers to teens.',
    'Conversation starters for kids, teens and grown-ups at the same table.',
  ],
  humor: [
    'Funny family moments and dinner table talk with kids.',
    'Parenting humor for every family dinner table.',
  ],
  emotional: [
    'Meaningful questions for families about memories and growing up together.',
    'Questions to ask your kids to get to know them better, year after year.',
  ],
  interactive: [
    'Would you rather questions and dinner table games for the whole family.',
    'Family dinner games and questions to play together at the table.',
  ],
  app: [
    'SameDay is a family app in development: one question a day for the dinner table.',
  ],
};

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** De zoekzin voor een item, vast per id (zelfde item geeft altijd dezelfde zin). */
export function searchLine(item) {
  const pool = LINES[item.pillar] ?? LINES.conversation;
  return pool[hash(item.id) % pool.length];
}

/** Caption zonder hashtags, met zoekzin. Items uit keywords-exempt.json houden hun oude caption. */
export function captionBody(item) {
  return EXEMPT.has(item.id) ? item.caption : `${item.caption}\n\n${searchLine(item)}`;
}

/** Tekst voor caption.txt: caption, zoekzin en hashtags. */
export function captionText(item) {
  return `${captionBody(item)}\n\n${item.hashtags.join(' ')}\n`;
}
