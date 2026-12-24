import { readFileSync } from 'node:fs';
import { migrateData } from '@/data/migrate';
import { createDemoData, createEmptyData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { cleanGuide, guideDone, guideReplay, guideRestart, guideShows, guideStop, GUIDE_STEPS } from '@/domain/guide';
import { placeBubble, targetUsable, type Rect } from '@/domain/coachLayout';
import { familyStats } from '@/domain/stats';
import { joinSpoken, pickSpeechLocale } from '@/utils/speechText';
import { createTranslator } from '@/i18n';
import { SUPPORTED_LOCALES } from '@/i18n/locales';
import type { AppData } from '@/domain/types';

let ok = true;
const check = (c: boolean, m: string) => { if (!c) ok = false; console.log(c ? 'ok  ' : 'FAIL', m); };

// 1. New families see the explanation; existing families keep everything as it was.
const fresh = createEmptyData('nl', 'NL');
check(GUIDE_STEPS.every((s) => guideShows(fresh.settings.guide, s)), 'new family: every part still to come');
check(fresh.settings.notifications === false, 'reminder stays off until the family says yes in the onboarding');
const existing = {
  ...createEmptyData('nl', 'NL'),
  onboarded: true,
  family: { id: 'f', name: 'Familie Test', createdAt: '2025-01-01', members: [] },
  settings: { ...DEFAULT_SETTINGS, notifications: true, reminderTime: '19:15', days: [1, 3, 5], guide: undefined },
} as AppData;
const migrated = migrateData(existing).data;
check(GUIDE_STEPS.every((s) => !guideShows(migrated.settings.guide, s)), 'existing family: the explanation never appears by itself');
check(
  migrated.settings.notifications === true && migrated.settings.reminderTime === '19:15' && migrated.settings.days.join() === '1,3,5',
  'existing family: reminder, time and question days unchanged',
);
check(!migrateData(migrated).changed, 'migration is idempotent');
const halfway = migrateData({ ...existing, onboarded: false } as AppData).data;
check(guideShows(halfway.settings.guide, 'today'), 'family half-way through the setup still gets the explanation');
check(cleanGuide({ seen: ['today', 'nonsense'], off: 'yes', pending: 'x' }, true).seen.join() === 'today', 'stored values are cleaned');
check(!guideShows(createDemoData(DEFAULT_SETTINGS).settings.guide, 'today'), 'sample family: no explanation');

// 2. Skip one part, stop everything, watch again.
let g = guideDone(fresh.settings.guide, 'today');
check(!guideShows(g, 'today') && guideShows(g, 'speak'), '"Skip this" closes only that part');
g = guideStop(g);
check(GUIDE_STEPS.every((s) => !guideShows(g, s)), '"Stop all explanations" stops every part');
g = guideReplay(g, 'memories');
check(guideShows(g, 'memories') && !guideShows(g, 'today'), 'one part from Settings shows again, the rest stays off');
g = guideDone(g, 'memories');
check(!guideShows(g, 'memories') && g.pending === undefined, 'after showing it, it is done again');
check(GUIDE_STEPS.every((s) => guideShows(guideRestart(), s)), '"Watch everything again" brings every part back');

// 3. Fictional examples are never stored: the onboarding screens write no answers or highlights,
//    and the guide adds nothing to the family's data or statistics.
for (const file of ['welcome', 'later', 'reminder', 'preferences', 'members', 'index']) {
  const src = readFileSync(`src/app/onboarding/${file}.tsx`, 'utf8');
  check(!/saveEntry|addEntry|saveHighlights|setAnswer/.test(src), `onboarding/${file} stores no answers or highlights`);
}
check(!/saveEntry|addEntry|saveHighlights|setAnswer/.test(readFileSync('src/components/CoachMark.tsx', 'utf8')), 'the explanation bubbles store nothing');
const after = { ...fresh, settings: { ...fresh.settings, guide: guideStop(guideDone(fresh.settings.guide, 'today')) } };
check(after.entries.length === 0 && after.highlights.length === 0, 'no entries or highlights after the explanation');
check(JSON.stringify(familyStats(after)) === JSON.stringify(familyStats(fresh)), 'statistics unchanged by the explanation');
for (const l of SUPPORTED_LOCALES) {
  const t = createTranslator(l);
  const example = [t('guide.exampleThen'), t('guide.exampleNow'), t('guide.exampleName')];
  check(example.every((x) => x && !JSON.stringify(after).includes(x)), `${l}: the fictional example is only on screen, never in the data`);
}

// 4. The bubble never covers the lit element, on small screens, with large text and long translations.
const screens = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
];
const insets = { top: 24, bottom: 16 };
const overlaps = (a: { top: number; bottom: number }, b: Rect) => a.top < b.y + b.height && a.bottom > b.y;
let placements = 0;
for (const screen of screens) {
  for (const y of [60, 140, 260, 380, screen.height - 160]) {
    for (const h of [48, 120, 220]) {
      const target = { x: 24, y, width: screen.width - 48, height: h };
      if (!targetUsable(screen, insets, target)) continue;
      for (const bubble of [140, 260, 420, 900]) {
        const p = placeBubble(screen, insets, target, bubble);
        const shown = Math.min(bubble, p.maxHeight);
        placements++;
        if (overlaps({ top: p.top, bottom: p.top + shown }, p.hole))
          check(false, `overlap at ${screen.width}x${screen.height} y=${y} h=${h} bubble=${bubble}`);
        if (p.top < insets.top || p.top + shown > screen.height - insets.bottom)
          check(false, `off screen at ${screen.width}x${screen.height} y=${y} h=${h} bubble=${bubble}`);
        if (p.left < 0 || p.left + p.width > screen.width) check(false, 'too wide');
      }
    }
  }
}
check(placements > 100, `bubble never covers the element or leaves the screen (${placements} layouts)`);
const tall = placeBubble({ width: 320, height: 568 }, insets, { x: 20, y: 200, width: 280, height: 60 }, 2000);
check(tall.maxHeight < 2000, 'a very long text scrolls inside the bubble instead of covering the element');

// 5. Spoken text joins what was typed.
check(joinSpoken('', ' hallo ') === 'hallo' && joinSpoken('Ik vond', 'het leuk') === 'Ik vond het leuk', 'spoken text is added with one space');
check(joinSpoken('Al getypt ', '') === 'Al getypt ', 'nothing heard → nothing changes');

// 5b. Speech language: works for every app language, with or without the family's country.
{
  const { LOCALES } = await import('@/i18n/locales');
  const COUNTRIES = ['NL', 'BE', 'DE', 'FR', 'ES', 'IT', 'PT', 'TR', 'GB', 'US', 'BR', 'CH'];
  for (const { code, defaultTag } of LOCALES) {
    for (const c of COUNTRIES) {
      const wanted = `${code}-${c}`;
      // Phone gives no list (Android 12, or an error): a real model tag, same language.
      const blind = pickSpeechLocale(wanted, defaultTag, [], []);
      check(blind.split('-')[0] === code && (blind === wanted || blind === defaultTag), `${wanted}: no list → ${blind}`);
      // Phone has only the usual variant installed: use it.
      check(pickSpeechLocale(wanted, defaultTag, [defaultTag], [defaultTag]) === defaultTag, `${wanted}: installed ${defaultTag}`);
      // Phone has another variant of the same language installed (iOS style tag): use that, never another language.
      const other = `${code}_ZZ`;
      check(pickSpeechLocale(wanted, defaultTag, [other], ['en-US', other]) === `${code}-ZZ`, `${wanted}: same language only`);
    }
  }
  check(pickSpeechLocale('en-NL', 'en-GB', [], []) === 'en-GB', 'English family in NL → en-GB');
  check(pickSpeechLocale('nl-BE', 'nl-NL', [], []) === 'nl-BE', 'Flemish family keeps nl-BE');
  check(pickSpeechLocale('nl-BE', 'nl-NL', ['nl-NL'], ['nl-NL', 'nl-BE']) === 'nl-NL', 'installed beats merely supported');
  check(pickSpeechLocale('pt-BR', 'pt-PT', [], ['pt-BR', 'pt-PT']) === 'pt-BR', 'Brazilian family keeps pt-BR');
  check(pickSpeechLocale('tr-DE', 'tr-TR', [], ['de-DE', 'tr-TR']) === 'tr-TR', 'Turkish family in DE → tr-TR');
}

// 6. Every explanation text exists, is filled in and keeps its placeholders in all 8 languages.
const nl = createTranslator('nl');
const keys = [
  ['guide.todayBody', '{name}'], ['guide.speakBody', '{name}'],
  ['guide.lookBackYear', '{name}'], ['guide.lookBackHalfYear', '{name}'], ['guide.membersTip', '{name}'],
  ['guide.reminderLead', '{family}'], ['guide.reminderYes', '{time}'], ['guide.laterYours', '{names}'], ['speak.start', '{name}'],
] as const;
for (const l of SUPPORTED_LOCALES) {
  const t = createTranslator(l);
  for (const [k, ph] of keys) {
    const raw = t.dynamic(k);
    check(raw.includes(ph) && raw !== nl.dynamic(k) || l === 'nl', `${l}: ${k} translated with ${ph}`);
  }
}

process.exit(ok ? 0 : 1);
