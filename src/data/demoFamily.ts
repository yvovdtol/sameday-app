import { CATALOG_VERSION, CATEGORIES, PRIVACY_VERSION } from '@/domain/options';
import type { AppData, CountryCode, Entry, Family, FamilyMember, Highlight, Locale, Settings } from '@/domain/types';
import { addDays, addYears, ageOn, fromISODate, toISODate, todayISO } from '@/utils/date';
import { answerStamp, highlightStamp } from '@/domain/age';
import { EXISTING_GUIDE, NEW_GUIDE } from '@/domain/guide';

/**
 * Fictional demo family used to review design & UX.
 * All dates are relative to "today", so the demo always has a memory from
 * exactly one year ago and a few questions that were asked twice.
 */

export const DEFAULT_SETTINGS: Settings = {
  // English is the default and fallback; the device language is suggested on first start.
  locale: 'en',
  frequency: 'daily',
  days: [0, 1, 2, 3, 4, 5, 6],
  // New families may see a question again from half a year (owner, 24-12-2026).
  resurfaceAfter: 'halfYear',
  notifications: false,
  // Privacy by default: nothing is shared until a parent switches it on.
  shareFeedback: false,
  privacyVersion: PRIVACY_VERSION,
  catalogVersion: CATALOG_VERSION,
  categories: [...CATEGORIES],
  // Only general holidays by default: religious traditions are chosen by the
  // family itself, never derived from the country.
  traditions: ['secular'],
  country: 'NL',
  ageAdaptive: true,
  reminderTime: '18:00',
  guide: NEW_GUIDE,
};

/** Birth date such that the member is `age` today and has a birthday on mm-dd. */
function birth(age: number, monthDay: string, today: string): string {
  const year = fromISODate(today).getFullYear() - age;
  let iso = `${year}-${monthDay}`;
  if (ageOn(iso, today) !== age) iso = `${year - 1}-${monthDay}`;
  return toISODate(fromISODate(iso));
}

function demoMembers(today: string): FamilyMember[] {
  return [
    // Adults and teenagers have only a category; children an age in years.
    { id: 'm-sanne', firstName: 'Sanne', ageGroup: 'adult', avatar: 'sunflower', avatarTone: 'ochre', role: 'parent' },
    { id: 'm-ruben', firstName: 'Ruben', ageGroup: 'adult', avatar: 'initial', avatarTone: 'sky', role: 'parent' },
    { id: 'm-noor', firstName: 'Noor', ageGroup: 'teen', avatar: 'butterfly', avatarTone: 'plum', role: 'child' },
    { id: 'm-daan', firstName: 'Daan', ageGroup: 'child', birthDate: birth(10, '06-23', today), avatar: 'ball', avatarTone: 'terracotta', role: 'child' },
    { id: 'm-lieke', firstName: 'Lieke', ageGroup: 'child', birthDate: birth(5, '03-07', today), avatar: 'rabbit', avatarTone: 'rose', role: 'child' },
  ];
}

/** Demo answers exist in Dutch and English; other languages see the English ones. */
type DemoText = { nl: string; en: string };
type DemoAnswer = { h?: DemoText; a?: DemoText };
type DemoEntry = { date: string; questionId: string; answers: Record<string, DemoAnswer> };

function demoEntries(today: string): DemoEntry[] {
  const yearAgo = addYears(today, -1);
  return [
    // ── Exactly one year ago: returns as today's question ─────────────────
    {
      date: yearAgo,
      questionId: 'q-superpower',
      answers: {
        'm-sanne': {
          h: { nl: 'Koffie in de zon op het balkon.', en: 'Coffee in the sun on the balcony.' },
          a: { nl: 'De tijd even stilzetten, zodat de kinderen niet zo snel groot worden.', en: "Pause time, so the kids don't grow up so fast." },
        },
        'm-ruben': {
          h: { nl: 'Daan heeft zelf zijn fietsband geplakt.', en: 'Daan fixed his own bike tyre.' },
          a: { nl: 'Teleporteren. Nooit meer in de file.', en: 'Teleporting. No more traffic jams.' },
        },
        'm-noor': {
          h: { nl: 'Een 8 voor Frans!', en: 'Got an 8 for French!' },
          a: { nl: 'Onzichtbaar worden, vooral bij de tandarts.', en: 'Becoming invisible, especially at the dentist.' },
        },
        'm-daan': {
          h: { nl: 'Voetbal in de regen.', en: 'Football in the rain.' },
          a: { nl: 'Supersnel rennen, sneller dan een cheeta.', en: 'Running super fast, faster than a cheetah.' },
        },
        'm-lieke': {
          h: { nl: 'Pannenkoeken!', en: 'Pancakes!' },
          a: { nl: 'Vliegen, net als een vlinder.', en: 'Flying, just like a butterfly.' },
        },
      },
    },
    // ── Asked a year ago and again three days ago ────────────────────────
    {
      date: addDays(yearAgo, -3),
      questionId: 'q-grow-up',
      answers: {
        'm-sanne': { a: { nl: 'Leren pottenbakken.', en: 'Learn pottery.' } },
        'm-ruben': { a: { nl: 'Ooit een marathon lopen.', en: 'Run a marathon one day.' } },
        'm-noor': { a: { nl: 'Dierenarts, denk ik.', en: 'A vet, I think.' } },
        'm-daan': { a: { nl: 'Profvoetballer bij Ajax.', en: 'A professional footballer.' } },
        'm-lieke': { a: { nl: 'Prinses. En brandweervrouw.', en: 'A princess. And a firefighter.' } },
      },
    },
    {
      date: addDays(today, -3),
      questionId: 'q-grow-up',
      answers: {
        'm-sanne': {
          h: { nl: 'Een lange wandeling met Lieke.', en: 'A long walk with Lieke.' },
          a: { nl: 'Nog steeds pottenbakken. Dit jaar ga ik echt op les.', en: "Still pottery. This year I'm really signing up." },
        },
        'm-ruben': {
          h: { nl: 'Een rustige ochtend.', en: 'A quiet morning.' },
          a: { nl: 'De halve marathon is gelukt, nu de hele.', en: 'Did the half marathon, now the full one.' },
        },
        'm-noor': {
          h: { nl: 'Met vriendinnen naar de film.', en: 'Cinema with friends.' },
          a: { nl: 'Iets met psychologie. Of architect. Ik weet het nog niet.', en: "Something in psychology. Or architecture. I don't know yet." },
        },
        'm-daan': {
          h: { nl: 'Een doelpunt gemaakt op training.', en: 'Scored a goal at practice.' },
          a: { nl: 'Voetballer, of iemand die games maakt.', en: 'Footballer, or someone who makes games.' },
        },
        'm-lieke': {
          h: { nl: 'Spelen met de kat.', en: 'Playing with the cat.' },
          a: { nl: 'Juf! Net als juf Mirjam.', en: 'A teacher! Just like Miss Miriam.' },
        },
      },
    },
    // ── Recent evenings ──────────────────────────────────────────────────
    {
      date: addDays(today, -1),
      questionId: 'q-small-thing',
      answers: {
        'm-sanne': {
          h: { nl: 'Samen soep gemaakt.', en: 'Made soup together.' },
          a: { nl: 'Dat Noor uit zichzelf de tafel dekte.', en: 'Noor set the table without being asked.' },
        },
        'm-ruben': {
          h: { nl: 'Fietsen door de mist.', en: 'Cycling through the fog.' },
          a: { nl: 'Een collega die koffie voor me haalde.', en: 'A colleague who brought me coffee.' },
        },
        'm-noor': {
          h: { nl: 'Vrij het laatste uur.', en: 'Last period was cancelled.' },
          a: { nl: 'Een nieuwe playlist ontdekt.', en: 'Found a new playlist.' },
        },
        'm-daan': {
          h: { nl: 'Gym was leuk.', en: 'PE was fun.' },
          a: { nl: 'Er lag sneeuw op de auto.', en: 'There was snow on the car.' },
        },
        'm-lieke': {
          h: { nl: 'Knutselen.', en: 'Crafts.' },
          a: { nl: 'Een glimmende steen gevonden.', en: 'Found a shiny stone.' },
        },
      },
    },
    {
      date: addDays(today, -2),
      questionId: 'q-weather',
      answers: {
        'm-sanne': { a: { nl: 'Licht bewolkt met opklaringen.', en: 'Partly cloudy with sunny spells.' } },
        'm-ruben': { a: { nl: 'Storm, maar nu windstil.', en: 'Stormy, but calm now.' } },
        'm-noor': { a: { nl: 'Mist. Gewoon moe.', en: 'Fog. Just tired.' } },
        'm-daan': { a: { nl: 'Onweer, want ik verloor met FIFA.', en: 'Thunder, because I lost at FIFA.' } },
        'm-lieke': { a: { nl: 'Een zonnetje!', en: 'A sunshine!' } },
      },
    },
    {
      date: addDays(today, -6),
      questionId: 'q-kindness',
      answers: {
        'm-sanne': { a: { nl: 'Ruben die stiekem de afwas had gedaan.', en: 'Ruben secretly did the dishes.' } },
        'm-ruben': { a: { nl: 'Lieke die een tekening voor me maakte.', en: 'Lieke made me a drawing.' } },
        'm-noor': { a: { nl: 'Mijn mentor die naar me luisterde.', en: 'My mentor really listened to me.' } },
        'm-daan': { a: { nl: 'Noor hielp met mijn spreekbeurt.', en: 'Noor helped with my presentation.' } },
        'm-lieke': { a: { nl: 'Daan gaf me zijn koekje.', en: 'Daan gave me his biscuit.' } },
      },
    },
    {
      date: addDays(today, -9),
      questionId: 'q-animal',
      answers: {
        'm-sanne': { a: { nl: 'Een uil: rustig en wijs.', en: 'An owl: calm and wise.' } },
        'm-ruben': { a: { nl: 'Een dolfijn.', en: 'A dolphin.' } },
        'm-noor': { a: { nl: 'Een kat. Slapen wanneer ik wil.', en: 'A cat. Sleep whenever I want.' } },
        'm-daan': { a: { nl: 'Een adelaar.', en: 'An eagle.' } },
        'm-lieke': { a: { nl: 'Een eenhoorn!', en: 'A unicorn!' } },
      },
    },
    {
      date: addDays(yearAgo, -9),
      questionId: 'q-animal',
      answers: {
        'm-sanne': { a: { nl: 'Een vos.', en: 'A fox.' } },
        'm-ruben': { a: { nl: 'Een dolfijn, altijd al.', en: 'A dolphin, always have.' } },
        'm-noor': { a: { nl: 'Een paard.', en: 'A horse.' } },
        'm-daan': { a: { nl: 'Een T-rex.', en: 'A T. rex.' } },
        'm-lieke': { a: { nl: 'Een poes. Miauw.', en: 'A kitty. Meow.' } },
      },
    },
    {
      date: addDays(today, -14),
      questionId: 'q-family-trait',
      answers: {
        'm-sanne': { a: { nl: 'Zondagochtend pannenkoeken.', en: 'Sunday morning pancakes.' } },
        'm-ruben': { a: { nl: 'Altijd te laat, maar wel samen.', en: 'Always late, but together.' } },
        'm-noor': { a: { nl: 'Heel hard meezingen in de auto.', en: 'Singing very loudly in the car.' } },
        'm-daan': { a: { nl: 'Spelletjesavond.', en: 'Game night.' } },
        'm-lieke': { a: { nl: 'Knuffelen op de bank.', en: 'Cuddles on the sofa.' } },
      },
    },
    {
      date: addDays(today, -21),
      questionId: 'q-brave',
      answers: {
        'm-sanne': { a: { nl: 'Nee zeggen tegen een extra project.', en: 'Saying no to an extra project.' } },
        'm-noor': { a: { nl: 'Een presentatie in het Engels.', en: 'Giving a presentation in English.' } },
        'm-daan': { a: { nl: 'Van de hoge duikplank.', en: 'Jumping off the high diving board.' } },
        'm-lieke': { a: { nl: 'Bij de dokter, zonder huilen.', en: 'At the doctor, without crying.' } },
      },
    },
    {
      date: addDays(today, -40),
      questionId: 'q-proud',
      answers: {
        'm-sanne': { a: { nl: 'Op hoe lief jullie voor elkaar zijn.', en: 'How kind you all are to each other.' } },
        'm-ruben': { a: { nl: 'De moestuin die echt iets opleverde.', en: 'The vegetable garden actually produced something.' } },
        'm-noor': { a: { nl: 'Mijn eerste bijbaantje.', en: 'My first part-time job.' } },
        'm-daan': { a: { nl: 'Mijn zwemdiploma C.', en: 'My swimming certificate.' } },
        'm-lieke': { a: { nl: 'Ik kan mijn naam schrijven!', en: 'I can write my name!' } },
      },
    },
  ];
}

/**
 * The demo family, keeping the user's language and country. Demo answers are
 * stored in Dutch or English (marked with the entry's `locale`), exactly like
 * real answers: they are never translated afterwards.
 */
export function createDemoData(settings: Pick<Settings, 'locale' | 'country' | 'traditions'>): AppData {
  const { locale } = settings;
  const written: 'nl' | 'en' = locale === 'nl' ? 'nl' : 'en';
  const today = todayISO();
  const members = demoMembers(today);
  const family: Family = {
    id: 'fam-demo',
    name: locale === 'nl' ? 'Familie Jansen' : 'The Jansen family',
    createdAt: addYears(today, -2),
    members,
  };
  const entries: Entry[] = demoEntries(today).map((e, i) => {
    const order = members.map((m) => m.id).filter((id) => e.answers[id]);
    return {
      id: `e-demo-${i}`,
      date: e.date,
      questionId: e.questionId,
      locale: written,
      speakingOrder: order,
      answers: order.map((id) => {
        const m = members.find((x) => x.id === id)!;
        const a = e.answers[id];
        return {
          memberId: id,
          ...answerStamp(m, e.date),
          answer: a.a?.[written],
        };
      }),
    };
  });
  // Highlights of the day are separate from the question's answers.
  const highlights: Highlight[] = demoEntries(today).flatMap((e) =>
    members.flatMap((m) => {
      const text = e.answers[m.id]?.h?.[written];
      return text ? [{ date: e.date, memberId: m.id, text, ...highlightStamp(m, e.date), locale: written }] : [];
    }),
  );
  return {
    onboarded: true,
    family,
    settings: { ...DEFAULT_SETTINGS, locale, country: settings.country, traditions: settings.traditions, guide: EXISTING_GUIDE },
    entries,
    highlights,
    specialDays: [],
    questionOverrides: {},
  };
}

/**
 * Fresh, empty data. On first start `locale` and `country` come from the
 * device settings. Religious traditions are never derived from the country:
 * the family chooses them itself.
 */
export function createEmptyData(locale: Locale, country: CountryCode, traditions?: Settings['traditions']): AppData {
  return {
    onboarded: false,
    family: null,
    settings: { ...DEFAULT_SETTINGS, locale, country, traditions: traditions ?? DEFAULT_SETTINGS.traditions },
    entries: [],
    highlights: [],
    specialDays: [],
    questionOverrides: {},
  };
}
