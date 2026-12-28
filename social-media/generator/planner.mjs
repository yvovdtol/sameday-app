#!/usr/bin/env node
// Planner (v2): houdt een doorlopende contentkalender van ≥ 30 dagen bij, vanaf morgen.
// - Uitgewerkte content (posts.json, reels.json) gaat eerst, in de volgorde van content/schedule.json;
//   items met 'pinDate' (bijv. oudejaarsavond) staan op hun eigen datum.
// - Lege dagen krijgen een automatisch concept volgens de contentmix (CONFIG.mix), het weekritme
//   (Reels op dinsdag en vrijdag) en de bijzondere momenten in content/moments.json.
// - Niets wordt herhaald: vragen, bankteksten (citaten, momenten, uitdagingen, keuzes, teasers), hooks
//   en het uiterlijk (variety.mjs) worden getoetst aan content/history.json.
// - Wat al in de wachtrij staat (content/queue.json) blijft staan; alleen 'rejected', 'regenerate' en
//   verlopen voorstellen worden vervangen. Goedgekeurd of gepubliceerd wordt nooit aangeraakt.
// - Uitvoer: content/planned.json, content/calendar.json, content/queue.json, content/history.json.
// Niets wordt gepubliceerd.
// Gebruik: node social-media/generator/planner.mjs [--days 35] [--start 2026-12-10]
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { category, CATEGORY_STYLE, library, SM_DIR } from './brand.mjs';
import { chooseLook, loadHistory, lookOf, saveHistory } from './variety.mjs';
import { loadQueue, saveQueue, LIVE, LOCKED, MIN_STOCK_DAYS, stockDays } from './queue.mjs';

const read = (f) => JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8'));
const readOpt = (f, d) => (existsSync(join(SM_DIR, 'content', f)) ? read(f) : d);

/** Redactionele keuzes; vastgelegd in strategie/INSTAGRAM-STRATEGIE.md. */
export const CONFIG = {
  // Doelmix (aandeel van alle feedposts). Wordt later bijgestuurd op basis van de weekrapporten.
  // 28 december 2026 (opdracht eigenaar): 30% humor, 30% praktische vragen (conversation + interactive), 20% emotie,
  // 15% app en 5% ontstaan van SameDay; dat laatste maken we met de hand, dus hier telt het bij conversation.
  mix: { conversation: 0.25, humor: 0.3, emotional: 0.2, interactive: 0.1, app: 0.15 },
  // Formats per pijler (de planner wisselt af en slaat formats zonder voorraad over).
  formats: {
    conversation: ['question', 'set', 'young', 'ages', 'question', 'yearLater'],
    humor: ['moment', 'funny', 'pickOne'],
    emotional: ['quote', 'deep', 'yearLater'],
    interactive: ['statement', 'challenge', 'pickOne', 'dilemma'],
    app: ['teaser'],
  },
  reelFormats: { conversation: ['keepTalking', 'round'], humor: ['momentReel', 'round'], emotional: ['quoteReel', 'yearReel'], interactive: ['challengeReel', 'dilemmaReel', 'round'], app: ['round'] },
  // Weekritme vanaf 2 januari 2027: 4 Reels (zo, ma, wo, vr) met de hand en 3 carrousels (di, do, za) automatisch
  // (28 december: ongeveer 90% van de Reel-weergaven kwam van niet-volgers, tegen een derde bij berichten).
  // Zo heeft de eigenaar één handeling per dag: op Reeldagen de Reel, op carrouseldagen hooguit een Story met sticker.
  // 0 = zondag. Losse afbeeldingen komen niet meer in de feed; ze worden carrousel of Story.
  rhythm: { 0: 'reel', 1: 'reel', 2: 'carousel', 3: 'reel', 4: 'carousel', 5: 'reel', 6: 'carousel' },
  // Aanbevolen tijden (UTC; startwaarden, bijsturen met Insights en de groeibriefings):
  // carrousel 16:00 Amsterdam (voor het eten), Reel 20:00 Amsterdam (avond, 14:00 New York), Story 17:00 Amsterdam.
  times: { default: '15:00Z', carousel: '15:00Z', reel: '19:00Z', story: '16:00Z' },
  avoid: {
    'q-st-screens': 'kan belerend overkomen over schermtijd',
    'q-worry': 'te persoonlijk voor een openbare post',
  },
  conversationCats: ['gratitude', 'feelings', 'dreams', 'family', 'imagination', 'values', 'memories', 'future', 'favorites', 'knowing', 'world', 'humor'], // 'special' (verjaardag, vakantie) alleen via momenten
  funnyCats: ['humor', 'imagination'],
  deepCats: ['feelings', 'values', 'gratitude', 'knowing'],
  yearCats: ['memories', 'dreams', 'future', 'knowing', 'favorites', 'family'],
  statementIcons: {
    'q-st-bedtime': ['bed', 'moon'],
    'q-st-kindness': ['heart', 'idea'],
    'q-st-homework': ['school', 'book'],
    'q-st-pets': ['dog', 'cat'],
    'q-st-dessert': ['cake', 'iceCream'],
  },
  // Opties voor 'would you rather' (pictogrammen uit de Brand Kit). Nieuwe dilemma's: hier toevoegen.
  dilemmaOptions: {
    'q-fly-invisible': [{ label: 'Fly', icon: 'bird', accent: 'sky' }, { label: 'Be invisible', icon: 'eye', accent: 'plum' }],
    'q-water-space': [{ label: 'Under water', icon: 'waves', accent: 'sky' }, { label: 'In space', icon: 'rocket', accent: 'plum' }],
    'q-past-future': [{ label: 'The past', icon: 'hourglass', accent: 'ochre' }, { label: 'The future', icon: 'rocket', accent: 'sky' }],
    'q-sweet-salty': [{ label: 'Only sweet', icon: 'cake', accent: 'rose' }, { label: 'Only savoury', icon: 'pizza', accent: 'ochre' }],
    'q-small-giant': [{ label: 'As small as a mouse', icon: 'mouse', accent: 'sage' }, { label: 'As big as a giant', icon: 'mountain', accent: 'terracotta' }],
    'q-animals-languages': [{ label: 'Talk to animals', icon: 'fox', accent: 'ochre' }, { label: 'Every language', icon: 'globe', accent: 'sky' }],
  },
  hashtags: {
    base: '#SameDayQuestion',
    conversation: [['#ConversationStarters', '#FamilyDinner', '#FamilyTime'], ['#DinnerTableTalk', '#FamilyConversations', '#ParentingTips'], ['#TalkToYourKids', '#FamilyDinner', '#ConversationStarters']],
    humor: [['#ParentingHumor', '#FamilyLife', '#DinnerTableTalk'], ['#MomLife', '#DadLife', '#FamilyDinner'], ['#ParentingLife', '#FamilyFun', '#FamilyDinner']],
    emotional: [['#FamilyMemories', '#MindfulParenting', '#FamilyTime'], ['#ParentingJourney', '#FamilyMoments', '#SlowLiving'], ['#GentleParenting', '#FamilyMemories', '#Connection']],
    interactive: [['#FamilyGames', '#DinnerTableTalk', '#FamilyFun'], ['#FamilyChallenge', '#ConversationStarters', '#FamilyTime'], ['#WouldYouRather', '#FamilyGames', '#FamilyDinner']],
    app: [['#FamilyApp', '#FamilyDinner', '#FamilyMemories']],
  },
};

const HOOKS = {
  conversation: ['A question for tonight’s table.', 'Something to ask over dinner tonight.', 'Tonight, try this one.', 'One question. Everyone gets a turn.', 'A small question for a slow evening.', 'Put this one on the table tonight.', 'Here is tonight’s question.', 'For the next time dinner goes quiet.', 'Ask this one before dessert.', 'A question that works at every age.'],
  weekend: ['A question for a slow weekend breakfast.', 'Weekend table, weekend question.', 'For a lazy weekend lunch.'],
  humor: ['If this sounds familiar, you are not alone.', 'Every family table, somewhere tonight.', 'Tell us we are not the only ones.', 'Recognise this?', 'Some evenings are just like this.'],
  emotional: ['Something to keep in mind tonight.', 'A small thought for a busy week.', 'For every parent at a busy table.', 'Save this for a tired evening.', 'A small note for the dinner table.'],
  interactive: ['A small game for tonight’s table.', 'Try this at dinner and see what happens.', 'Tonight’s table challenge.', 'Pick a side. Then explain why.', 'Everyone plays. Nobody loses.'],
  app: ['A peek inside SameDay.', 'Something we are building.', 'How SameDay works.'],
};
const CTAS = ['Save it for dinner.', 'Try it at your table tonight.', 'Save this for a quiet evening.', 'Ask it tonight and listen.', 'Send this to the person you have dinner with.', 'Tell us below what your table said.', 'Which answer surprised you most?', 'Save this one for the weekend.'];
// Audio voor Reels: alleen suggesties. De eigenaar kiest zelf audio uit de muziekbibliotheek van Instagram.
const AUDIO_NOTE = 'Kies alleen audio die Instagram je zelf in de app aanbiedt (zakelijke accounts zien alleen muziek die daarvoor is vrijgegeven). Voeg geen eigen muziekbestanden toe.';
export const AUDIO = {
  warm: `Warm en luchtig: akoestische gitaar of zachte piano, rustig tempo. Zoek in Instagram op "warm acoustic" of "cozy instrumental". ${AUDIO_NOTE}`,
  calm: `Zacht en ingetogen: langzame piano of strijkers, geen zang. Zoek in Instagram op "soft piano emotional" of "calm piano". ${AUDIO_NOTE}`,
  playful: `Licht en speels, met een duidelijke tel: pizzicato, ukelele of xylofoon. Zoek in Instagram op "playful pizzicato" of "funny ukulele". Laat elke nieuwe regel op een tel vallen. ${AUDIO_NOTE}`,
  upbeat: `Vrolijk en vlot, zonder zang: handclaps of lichte percussie. Zoek in Instagram op "upbeat happy instrumental" of "game show light". ${AUDIO_NOTE}`,
};
const AUDIO_BY_FORMAT = { round: 'warm', keepTalking: 'calm', yearReel: 'calm', dilemmaReel: 'upbeat', momentReel: 'playful', quoteReel: 'calm', challengeReel: 'upbeat' };
const END_SLIDES = [
  { title: 'Save it for dinner.', body: 'One question is enough for a whole evening.' },
  { title: 'Your turn tonight.', body: 'Ask it at the table, and let everyone answer in their own way.' },
  { title: 'Small question. Big evening.', body: 'Give everyone time to answer. The youngest too.' },
  { title: 'Send it to your table.', body: 'The person you have dinner with will know what to do.' },
];
export const kindFor = (date) => CONFIG.rhythm[weekday(date)];
export const timeFor = (kind) => CONFIG.times[kind] ?? CONFIG.times.default;
const STORY_FORMATS = new Set(['question', 'young', 'statement', 'dilemma', 'funny', 'deep', 'weekend', 'moment-q', 'set']);

const hash = (s) => parseInt(createHash('sha256').update(s).digest('hex').slice(0, 8), 16);
const byHash = (seed) => (a, b) => hash(seed + (a.id ?? a)) - hash(seed + (b.id ?? b));
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const day = (d, n) => new Date(new Date(d + 'T00:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10);
const weekday = (d) => new Date(d + 'T00:00:00Z').getUTCDay();
const qById = new Map(library.questions.map((q) => [q.id, q]));
const isCurated = (id) => /^[PR]\d+$/.test(id);
const DEAD = new Set(['rejected', 'expired', 'replaced']);

/** Alles wat een item 'verbruikt' (voor de herhalingscontrole). */
export function usage(item) {
  const q = new Set();
  for (const u of item.slides ?? item.scenes ?? []) {
    if (u.questionId) q.add(u.questionId);
    for (const it of u.items ?? []) if (it.questionId) q.add(it.questionId);
  }
  return { questionIds: [...q], bankIds: item.bankIds ?? [] };
}

export function plan({ days = 35, start } = {}) {
  const today = new Date().toISOString().slice(0, 10);
  start ??= day(today, 1);
  const curatedPosts = read('posts.json').posts;
  const curatedReels = read('reels.json').reels;
  const curated = [...curatedPosts, ...curatedReels];
  const schedule = read('schedule.json').items;
  const storyOf = new Map(schedule.map((i) => [i.id, !!i.story]));
  const bank = read('bank.json');
  const moments = readOpt('moments.json', { moments: [] }).moments;
  const prevPlanned = readOpt('planned.json', { posts: [], reels: [] });
  const queue = loadQueue();
  const history = loadHistory();
  const specs = new Map([...curated, ...prevPlanned.posts, ...prevPlanned.reels].map((x) => [x.id, x]));
  const fixed = new Set(schedule.filter((i) => i.date).map((i) => i.id)); // staat met datum in schedule.json: nooit automatisch laten vervallen
  // Stories van de maandcampagne: één per dag, los van de feed. Ze staan op een eigen plek en vervallen niet vanzelf.
  const campaign = readOpt('campaign.json', { month: '', days: [] });
  for (const d of campaign.days) {
    const date = `${campaign.month}-${String(d.d).padStart(2, '0')}`;
    const id = `S${date.slice(2).replace(/-/g, '')}`;
    fixed.add(id);
    if (date >= start && !queue.items[id]) queue.add({ id, date, time: '15:00Z', kind: 'story', slot: 'story' });
  }

  // 1. Automatische voorstellen waarvan de datum verstreek zonder goedkeuring vervallen.
  for (const it of Object.values(queue.items)) {
    if (it.status === 'pending' && it.date < start && !isCurated(it.id) && !fixed.has(it.id)) queue.set(it.id, 'expired', 'planner', 'datum verstreken zonder goedkeuring');
  }
  // Nieuw weekritme: automatische voorstellen die niet (meer) bij hun dag passen, vervallen en komen terug in de voorraad.
  for (const it of Object.values(queue.items)) {
    if (it.status === 'pending' && it.date >= start && !isCurated(it.id) && !fixed.has(it.id) && (it.kind === 'image' || (it.kind === 'reel') !== (kindFor(it.date) === 'reel'))) queue.set(it.id, 'expired', 'planner', 'past niet in het weekritme (4 Reels, 3 carrousels)');
  }
  // 'regenerate' wordt hier verwerkt: het oude item vervalt, de datum komt vrij voor een nieuw concept.
  for (const it of Object.values(queue.items)) if (it.status === 'regenerate') queue.set(it.id, 'replaced', 'planner', 'vervangen door een nieuw concept');
  const live = Object.values(queue.items).filter((i) => LIVE.has(i.status));

  // 2. Wat is al verbruikt? Geschiedenis (behalve afgewezen/verlopen/vervangen) plus alle uitgewerkte content.
  const usedQ = new Set(Object.keys(CONFIG.avoid));
  const usedBank = new Set();
  const usedHooks = [];
  // Afgewezen en vervangen concepten worden nooit hergebruikt; alleen verlopen voorstellen komen terug in de voorraad.
  for (const h of history.items) {
    if ((queue.items[h.id]?.status ?? h.status) === 'expired') continue;
    h.questionIds?.forEach((q) => usedQ.add(q));
    h.bankIds?.forEach((b) => usedBank.add(b));
    if (h.hook) usedHooks.push(h.hook);
  }
  for (const c of curated) if (queue.items[c.id]?.status !== 'rejected') {
    usage(c).questionIds.forEach((q) => usedQ.add(q));
    if (c.hook) usedHooks.push(c.hook);
    const first = c.slides?.find((x) => x.type !== 'cover') ?? null;
    if (first?.type === 'end') usedHooks.push(first.title);
  }
  // Ook de eerste captionregel van uitgewerkte posts: automatische haken mogen die niet herhalen.
  for (const c of curated) if (queue.items[c.id]?.status !== 'rejected') usedHooks.push(c.caption.split('\n')[0]);
  const recentLooks = history.items.filter((h) => !DEAD.has(h.status) && h.look && h.date < start).sort((a, b) => a.date.localeCompare(b.date)).map((h) => h.look);
  const pillarCount = Object.fromEntries(Object.keys(CONFIG.mix).map((k) => [k, 0]));
  for (const h of history.items) if (!DEAD.has(queue.items[h.id]?.status ?? h.status) && h.pillar in pillarCount && h.date < start) pillarCount[h.pillar]++;

  // 3. Vaste plekken. Feed: alles wat leeft in de wachtrij, daarna de redactieplanning (schedule.json, met datum en
  //    plek 'feed' of 'story') en pinDates. Story: losse beelden die als Story van die dag dienen.
  const byDate = new Map();
  const storyByDate = new Map();
  const queued = new Set(Object.values(queue.items).filter((i) => !DEAD.has(i.status)).map((i) => i.id));
  const entryFor = (c, date, slot = 'feed') => {
    const kind = slot === 'story' ? 'story' : c.scenes ? 'reel' : c.format;
    return { id: c.id, date, time: timeFor(kind), kind, slot, story: true };
  };
  const planned = new Map(schedule.filter((i) => i.date).map((i) => [i.id, i]));
  for (const c of curated) if (c.pinDate && !planned.has(c.id)) planned.set(c.id, { id: c.id, date: c.pinDate, slot: 'feed' });
  for (const [id, sch] of planned) {
    const c = specs.get(id); // ook automatische concepten mogen in schedule.json een vaste datum krijgen
    const cur = queue.items[id];
    if (!c || DEAD.has(cur?.status) || ['published', 'publishing'].includes(cur?.status) || sch.date < start) continue;
    const e = entryFor(c, sch.date, sch.slot);
    if (cur) Object.assign(cur, { date: e.date, time: e.time, kind: e.kind, slot: e.slot, story: true });
    else queue.add(e);
  }
  // Een automatisch voorstel dat nog wacht, maakt plaats voor uitgewerkte content op dezelfde datum.
  const fixedDates = new Set([...planned.values()].filter((p) => p.slot !== 'story').map((p) => p.date));
  for (const it of Object.values(queue.items)) {
    if (it.status === 'pending' && !isCurated(it.id) && !fixed.has(it.id) && fixedDates.has(it.date) && it.date >= start) queue.set(it.id, 'expired', 'planner', 'plek nodig voor uitgewerkte content');
  }
  const past = []; // al geplaatst vóór de startdatum (soms twee op één dag)
  for (const it of Object.values(queue.items)) {
    if (!LIVE.has(it.status) || (it.date < start && !LOCKED.has(it.status))) continue;
    if (it.status === 'pending' && it.slot !== 'story') it.time = timeFor(it.kind);
    if (it.slot === 'story') storyByDate.set(it.date, it);
    else if (it.date < start) past.push(it);
    else byDate.set(it.date, it);
  }
  // Uitgewerkte items zonder datum in de planning: op de eerstvolgende vrije dag van hun soort.
  const toPlace = [
    ...live.filter((i) => isCurated(i.id) && i.status === 'pending' && i.date < start && !planned.has(i.id)).map((i) => i.id),
    ...schedule.filter((i) => !i.date && !queued.has(i.id)).map((i) => i.id),
  ];
  for (const id of toPlace) {
    const c = curated.find((x) => x.id === id);
    const want = c.scenes ? 'reel' : 'carousel';
    let free = start;
    while (byDate.has(free) || kindFor(free) !== want) free = day(free, 1);
    const entry = queue.items[id] ? Object.assign(queue.items[id], { date: free, time: timeFor(want), slot: 'feed' }) : queue.add(entryFor(c, free));
    byDate.set(free, entry);
  }

  // 4. Lege dagen vullen, dag voor dag (zodat mix en variatie ook de vaste items meetellen).
  const ctx = { usedQ, usedBank, usedHooks, bank };
  const generated = [];
  const recentFmts = []; // formats in kalendervolgorde, ook van uitgewerkte content
  for (let n = 0; n < days; n++) {
    const date = day(start, n);
    if (byDate.has(date)) {
      const spec = specs.get(byDate.get(date).id);
      recentFmts.push(spec?.formatName ?? spec?.format);
      if (spec?.pillar) pillarCount[spec.pillar] = (pillarCount[spec.pillar] ?? 0) + 1;
      if (spec?.slides) recentLooks.push(lookOf(spec));
      continue;
    }
    const moment = moments.find((m) => m.date === date && !usedQ.has(m.questionId));
    const isReelDay = kindFor(date) === 'reel';
    const pillar = moment ? 'conversation' : nextPillar(pillarCount, date);
    const tries = [];
    if (isReelDay) {
      if (moment) tries.push(['keepTalking', moment]);
      for (const f of rotate(CONFIG.reelFormats[pillar], hash(date))) tries.push([f]);
      for (const p of Object.keys(CONFIG.reelFormats)) for (const f of CONFIG.reelFormats[p]) tries.push([f, null, p]); // terugval
    } else {
      if (moment) tries.push(['moment-q', moment]);
      if ([0, 6].includes(weekday(date)) && pillar === 'conversation') tries.push(['weekend']);
      for (const f of rotate(CONFIG.formats[pillar], hash(date))) tries.push([f]);
      for (const f of CONFIG.formats.conversation) tries.push([f, null, 'conversation']); // terugval
    }
    let item = null;
    // Hetzelfde format niet binnen vijf dagen herhalen (tenzij er niets anders is).
    const recentFormats = recentFmts.slice(-5);
    // Bij afwijzen of opnieuw maken: liefst een ander format dan het vorige concept op deze dag.
    const deadHere = history.items.filter((h) => h.date === date && DEAD.has(queue.items[h.id]?.status ?? h.status)).map((h) => h.format);
    const stale = (t) => (t[0] !== 'moment-q' && recentFormats.includes(t[0])) || deadHere.includes(t[0]);
    tries.sort((a, b) => stale(a) - stale(b));
    for (const [fmt, arg, p] of tries) {
      item = FORMATS[fmt]({ ...ctx, date, pillar: p ?? pillar, seed: `${date}:${fmt}` }, arg);
      if (item) break;
    }
    if (!item) {
      console.warn(`${date}: geen voorraad meer (vragen/bank op); dag blijft leeg. Vul bank.json aan of dien een verzoek in voor nieuwe vragen.`);
      continue;
    }
    item.id = freshId(date, queue);
    item.status = 'auto-concept';
    if (item.slides && item.format === 'image') toCarousel(item, `${date}:end`);
    if (item.scenes) item.audio ??= AUDIO[AUDIO_BY_FORMAT[item.formatName] ?? 'warm'];
    if (item.slides) applyLook(item, recentLooks);
    const u = usage(item);
    u.questionIds.forEach((q) => usedQ.add(q));
    u.bankIds.forEach((b) => usedBank.add(b));
    if (item.hook) usedHooks.push(item.hook);
    usedHooks.push(item.caption.split('\n')[0]);
    pillarCount[item.pillar]++;
    recentFmts.push(item.formatName);
    const kind = item.scenes ? 'reel' : item.format;
    const entry = queue.add({ id: item.id, date, time: timeFor(kind), kind, slot: 'feed', story: true });
    byDate.set(date, entry);
    generated.push(item);
    history.items.push({ id: item.id, date, pillar: item.pillar, format: item.formatName, look: item.slides ? lookOf(item) : null, ...u, hook: item.hook ?? null, firstLine: item.caption.split('\n')[0], status: 'pending', createdAt: new Date().toISOString() });
  }

  // 5. Uitgewerkte content ook in de geschiedenis (variatie en herhaling), en statussen synchroon.
  for (const c of curated) if (queue.items[c.id] && !history.items.some((h) => h.id === c.id)) {
    history.items.push({ id: c.id, date: queue.items[c.id].date, pillar: c.pillar, format: c.scenes ? 'reel' : c.format, look: c.slides ? lookOf(c) : null, ...usage(c), hook: null, firstLine: c.caption.split('\n')[0], status: queue.items[c.id].status, createdAt: new Date().toISOString() });
  }
  for (const h of history.items) if (queue.items[h.id]) Object.assign(h, { status: queue.items[h.id].status, date: queue.items[h.id].date });

  const autos = [...[...prevPlanned.posts, ...prevPlanned.reels].filter((x) => queue.items[x.id] && !DEAD.has(queue.items[x.id].status)), ...generated];
  const all = new Map([...specs, ...generated.map((g) => [g.id, g])]);
  const calendar = [...past, ...byDate.values()]
    .filter((e) => LIVE.has(e.status))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => {
      const s = all.get(e.id);
      const extra = storyByDate.get(e.date);
      return { date: e.date, time: e.time, id: e.id, kind: e.kind, pillar: s?.pillar, format: s?.formatName ?? (s?.scenes ? 'reel' : s?.format), title: s?.title ?? s?.caption.split('\n')[0], story: true, storyId: extra?.id ?? e.id, storyTime: timeFor('story'), audio: s?.audio ?? null, source: isCurated(e.id) ? 'fixed' : 'auto', status: e.status };
    });
  return { autos, calendar, queue, history, pillarCount };
}

function rotate(arr, k) {
  const i = k % arr.length;
  return [...arr.slice(i), ...arr.slice(0, i)];
}
/** Pijler met de grootste achterstand t.o.v. de doelmix; nooit drie keer achter elkaar dezelfde. */
function nextPillar(count, date) {
  const total = Object.values(count).reduce((a, b) => a + b, 0) + 1;
  return Object.keys(CONFIG.mix).sort((a, b) => CONFIG.mix[b] * total - count[b] - (CONFIG.mix[a] * total - count[a]) || hash(date + a) - hash(date + b))[0];
}
function freshId(date, queue) {
  const base = `A${date.slice(2).replace(/-/g, '')}`;
  for (const suf of ['', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) if (!queue.items[base + suf]) return base + suf;
  throw new Error(`Te veel varianten voor ${date}`);
}
const OPTIONS_FREE = new Set(['stamp', 'yearLater', 'ages', 'dark']);
function applyLook(item, recent) {
  const first = item.slides[0];
  const q = first.questionId ? qById.get(first.questionId) : null;
  const hint = { accent: q ? CATEGORY_STYLE[q.category]?.accent : null };
  if (!first.design) {
    const pick = chooseLook(item.id, first.type, recent, hint);
    if (pick.design !== 'classic') Object.assign(first, { design: pick.design, v: pick.v });
  } else if (OPTIONS_FREE.has(first.design)) {
    // Vast template (stempel, jaar later, leeftijden): wel kleur, achtergrond en logo laten variëren.
    first.v = { ...chooseLook(item.id, first.type, recent, hint, first.design).v, ...first.v };
  }
  // Carrousel: overige slides passend bij de cover.
  for (const s of item.slides.slice(1)) {
    if (s.type === 'listItem' && first.design === 'coverGiant') Object.assign(s, { design: 'itemNumber', v: { accent: first.v?.accent } });
    if (s.type === 'end' && hash(item.id) % 2) s.design = 'endSave';
  }
  recent.push(lookOf(item));
}

// ---- Bouwers per format: geven een item terug, of null als er geen ongebruikte voorraad is -------
const pickHook = (c, kind) => pickFrom(c, HOOKS[kind]);
/** Haak uit een vaste lijst die nog niet gebruikt is; anders de langst niet gebruikte. */
const pickFrom = (c, pool) => {
  const free = pool.filter((h) => !c.usedHooks.includes(h)).sort(byHash(c.seed));
  return free[0] ?? [...pool].sort((a, b) => c.usedHooks.lastIndexOf(a) - c.usedHooks.lastIndexOf(b))[0];
};
const pickCta = (c) => [...CTAS].sort(byHash(c.seed + 'cta'))[0];
const tags = (c, pillar) => [CONFIG.hashtags.base, ...CONFIG.hashtags[pillar][hash(c.seed + 'tags') % CONFIG.hashtags[pillar].length]];
const freeQ = (c, filter) => library.questions.filter((q) => !c.usedQ.has(q.id) && filter(q)).sort(byHash(c.seed));
const freeBank = (c, group) => (c.bank[group] ?? []).filter((b) => !c.usedBank.has(b.id)).sort(byHash(c.seed));

function questionPost(c, q, { formatName, label, hookKind = 'conversation', young = false, slideExtra = {} }) {
  const hook = pickHook(c, hookKind);
  const slides = [{ type: 'question', questionId: q.id, label, ...slideExtra }];
  if (young) slides.push({ type: 'young', questionId: q.id });
  const lines = [hook, q.text.en];
  if (young) lines.push(`For the youngest at the table, swipe for the short version: "${q.young.en}"`);
  else if (q.young?.en && hash(c.seed) % 2) lines.push(`For little ones, try: "${q.young.en}"`);
  if (q.followUps?.en?.[0]) lines.push(`Then keep talking: "${q.followUps.en[0]}"`);
  lines.push(pickCta(c));
  return {
    pillar: c.pillar, formatName, hook, title: q.text.en, format: slides.length > 1 ? 'carousel' : 'image', slides,
    caption: lines.join('\n\n'), hashtags: tags(c, c.pillar === 'app' ? 'conversation' : c.pillar),
    alt: `An illustrated card in warm colours with the SameDay logo and the question: ${q.text.en}${young ? ` A second slide shows the version for young children: ${q.young.en}` : ''}`,
  };
}

/** Groeifase: geen losse afbeeldingen in de feed. Vul aan tot carrousel (kindversie, vervolgvragen, slotslide). */
export function toCarousel(item, seed) {
  const main = item.slides.find((s) => s.type === 'question' && s.questionId);
  const q = main ? qById.get(main.questionId) : null;
  const extra = [];
  if (q?.young?.en && !item.slides.some((s) => s.type === 'young')) extra.push({ type: 'young', questionId: q.id });
  if ((q?.followUps?.en?.length ?? 0) >= 2) extra.push({ type: 'followups', questionId: q.id });
  // Zonder vraag (uitdaging, keuze, gedachte) passen alleen de algemene slotslides.
  const pool = q ? END_SLIDES : [END_SLIDES[0], END_SLIDES[3]];
  const end = pool[hash(seed) % pool.length];
  item.slides.push(...extra, { type: 'end', ...end });
  item.format = 'carousel';
  const lines = item.caption.split('\n\n');
  const swipe = extra.length ? (extra.some((s) => s.type === 'followups') ? 'Swipe for the follow-up questions.' : 'Swipe for the version for little ones.') : 'Swipe to the end, then save it for dinner.';
  if (!lines.some((l) => /^Swipe|swipe for/i.test(l))) lines.splice(Math.max(1, lines.length - 1), 0, swipe);
  item.caption = lines.join('\n\n');
  item.alt = `${item.alt} ${extra.length ? 'Followed by ' + extra.map((s) => (s.type === 'young' ? 'the version for young children' : 'two follow-up questions')).join(' and ') + ', and' : 'Followed by'} a closing slide: ${end.title}`;
  return item;
}

const FORMATS = {
  question: (c) => {
    const q = freeQ(c, (q) => CONFIG.conversationCats.includes(q.category))[0];
    return q ? questionPost(c, q, { formatName: 'question', label: 'A question for the table' }) : null;
  },
  weekend: (c) => {
    const q = freeQ(c, (q) => CONFIG.conversationCats.includes(q.category))[0];
    return q ? questionPost(c, q, { formatName: 'weekend', label: 'For the weekend', hookKind: 'weekend', slideExtra: {} }) : null;
  },
  young: (c) => {
    const q = freeQ(c, (q) => CONFIG.conversationCats.includes(q.category) && q.young?.en)[0];
    return q ? questionPost(c, q, { formatName: 'young', label: 'A question for the table', young: true }) : null;
  },
  funny: (c) => {
    const q = freeQ(c, (q) => CONFIG.funnyCats.includes(q.category))[0];
    return q ? questionPost(c, q, { formatName: 'funny', label: 'A silly one for tonight' }) : null;
  },
  deep: (c) => {
    const q = freeQ(c, (q) => CONFIG.deepCats.includes(q.category) && q.minAge >= 4)[0];
    return q ? questionPost(c, q, { formatName: 'deep', label: 'After the plates are cleared', hookKind: 'emotional', slideExtra: { design: 'dark' } }) : null;
  },
  'moment-q': (c, m) => {
    const q = qById.get(m.questionId);
    if (!q) return null;
    const item = questionPost(c, q, { formatName: 'moment-q', label: m.name, slideExtra: { design: 'stamp', stamp: m.stamp, stampTop: 'A question for' } });
    const everyone = ['religious', 'cultural'].includes(m.kind) ? `For everyone celebrating ${m.name}, and anyone who wants to join in.` : null;
    item.title = `${m.name}: ${q.text.en}`;
    item.caption = [`${m.name}.`, everyone, q.text.en, 'One question, everyone gets a turn.', pickCta(c)].filter(Boolean).join('\n\n');
    item.momentId = m.id;
    return item;
  },
  set: (c) => {
    const cats = CONFIG.conversationCats.map((id) => ({ id, qs: freeQ(c, (q) => q.category === id) })).filter((x) => x.qs.length >= 4).sort(byHash(c.seed));
    if (!cats.length) return null;
    const qs = cats[0].qs.slice(0, 4);
    const cn = category(cats[0].id);
    return {
      pillar: c.pillar, formatName: 'set', hook: null, format: 'carousel',
      slides: [
        { type: 'cover', overline: `Question set · ${cn.name.en}`, title: `Four questions about ${lower(cn.name.en)}`, doodle: ['LeafSprig', 'SparkleCluster', 'EveningCloud', 'StarScatter'][hash(c.seed) % 4] },
        ...qs.map((q, i) => ({ type: 'listItem', n: i + 1, questionId: q.id })),
        { type: 'end', title: 'Pick one. Just one.', body: 'One question is enough for a whole evening. Save the others for later.' },
      ],
      caption: [`Four questions about ${lower(cn.name.en)} for your table.`, cn.description.en, 'You do not need all four. Pick one, ask it, and give everyone time to answer.', pickCta(c)].join('\n\n'),
      hashtags: tags(c, 'conversation'),
      alt: `Six slides with four questions about ${lower(cn.name.en)}, such as: ${qs[0].text.en}`,
    };
  },
  ages: (c) => {
    const bands = [[3, 4, '3+'], [5, 6, '5+'], [7, 99, '7+']];
    const items = bands.map(([lo, hi, age]) => ({ age, q: freeQ(c, (q) => CONFIG.conversationCats.includes(q.category) && q.minAge >= lo && q.minAge <= hi)[0] }));
    if (items.some((i) => !i.q)) return null;
    const hook = pickHook(c, 'conversation');
    return {
      pillar: c.pillar, formatName: 'ages', hook, format: 'image',
      slides: [{ type: 'ages', design: 'ages', overline: 'Conversation starters', title: 'One table, every age', items: items.map((i) => ({ age: i.age, questionId: i.q.id })) }],
      caption: [hook, 'Three questions, three ages. Start with the one that fits the youngest at your table, or let everyone pick.', ...items.map((i) => `${i.age} ${i.q.text.en}`), pickCta(c)].join('\n\n'),
      hashtags: tags(c, 'conversation'),
      alt: `A card titled One table, every age, with three questions for ages ${items.map((i) => i.age).join(', ')}: ${items.map((i) => i.q.text.en).join(' ')}`,
    };
  },
  yearLater: (c) => {
    const q = freeQ(c, (q) => CONFIG.yearCats.includes(q.category))[0];
    if (!q) return null;
    const hook = pickHook(c, 'emotional');
    return {
      pillar: c.pillar, formatName: 'yearLater', hook, format: 'image',
      slides: [{ type: 'yearLater', design: 'yearLater', questionId: q.id }],
      caption: [hook, q.text.en, 'Ask it tonight. Remember the answers. Then ask the same question next year.', 'The question stays the same. The answers grow up.', pickCta(c)].join('\n\n'),
      hashtags: tags(c, 'emotional'),
      alt: `Two cards side by side, This year and Next year, both with the question: ${q.text.en}`,
    };
  },
  quote: (c) => {
    const b = freeBank(c, 'quotes')[0];
    if (!b) return null;
    const hook = pickHook(c, 'emotional');
    return {
      pillar: c.pillar, formatName: 'quote', hook, format: 'image', bankIds: [b.id],
      slides: [{ type: 'quote', text: b.text }],
      caption: [b.text, hook, pickCta(c)].join('\n\n'),
      hashtags: tags(c, 'emotional'),
      alt: `A quote card: ${b.text}`,
    };
  },
  moment: (c) => {
    const b = freeBank(c, 'moments')[0];
    if (!b) return null;
    const hook = pickHook(c, 'humor');
    return {
      pillar: c.pillar, formatName: 'moment', hook, format: 'image', bankIds: [b.id],
      slides: [{ type: 'moment', overline: 'Family life', title: b.title, lines: b.lines, punchline: true }],
      caption: [hook, `${b.title} ${b.lines.join(' ')}`, 'Tell us below which one happens at your table.'].join('\n\n'),
      hashtags: tags(c, 'humor'),
      alt: `A checklist card titled ${b.title} ${b.lines.join(' ')}`,
    };
  },
  challenge: (c) => {
    const b = freeBank(c, 'challenges')[0];
    if (!b) return null;
    const hook = pickHook(c, 'interactive');
    return {
      pillar: c.pillar, formatName: 'challenge', hook, format: 'image', bankIds: [b.id],
      slides: [{ type: 'challenge', title: b.title, rules: b.rules, footer: b.footer }],
      caption: [hook, `${b.title}.`, b.rules.map((r, i) => `${i + 1}. ${r}`).join('\n'), b.footer, 'Send this to the person you have dinner with.'].join('\n\n'),
      hashtags: tags(c, 'interactive'),
      alt: `A dinner table challenge card titled ${b.title}, with the rules: ${b.rules.join(' ')}`,
    };
  },
  pickOne: (c) => {
    const b = freeBank(c, 'pickOne')[0];
    if (!b) return null;
    const kind = c.pillar === 'humor' ? 'humor' : 'interactive';
    const hook = pickHook(c, kind);
    return {
      pillar: c.pillar, formatName: 'pickOne', hook, format: 'image', bankIds: [b.id],
      slides: [{ type: 'pickOne', title: b.title, options: b.options, footer: b.footer }],
      caption: [hook, b.title, b.options.map((o) => o.label).join(', ') + '.', b.footer, 'Tell us below what your table picked.'].join('\n\n'),
      hashtags: tags(c, kind),
      alt: `A card with four choices. ${b.title} ${b.options.map((o) => o.label).join(', ')}.`,
    };
  },
  statement: (c) => {
    const q = freeQ(c, (q) => q.category === 'statements' && CONFIG.statementIcons[q.id])[0];
    if (!q) return null;
    const hook = pickHook(c, 'interactive');
    return {
      pillar: c.pillar, formatName: 'statement', hook, format: 'image',
      slides: [{ type: 'statement', questionId: q.id, icons: CONFIG.statementIcons[q.id] }],
      caption: [hook, q.text.en, 'Everyone picks a side and gets one minute to explain why. Changing sides is allowed.'].join('\n\n'),
      hashtags: tags(c, 'interactive'),
      alt: `A card with a statement and a scale from totally agree to no way: ${q.text.en}`,
    };
  },
  dilemma: (c) => {
    const q = freeQ(c, (q) => q.category === 'dilemmas' && CONFIG.dilemmaOptions[q.id])[0];
    if (!q) return null;
    const hook = pickHook(c, 'interactive');
    return {
      pillar: c.pillar, formatName: 'dilemma', hook, format: 'image',
      slides: [{ type: 'dilemma', questionId: q.id, options: CONFIG.dilemmaOptions[q.id] }],
      caption: [hook, q.text.en, 'No middle option. Pick one, then explain why.', 'Tell us below which side your table picked.'].join('\n\n'),
      hashtags: tags(c, 'interactive'),
      alt: `A would you rather card: ${q.text.en}`,
    };
  },
  teaser: (c) => {
    const b = freeBank(c, 'teasers')[0];
    if (!b) return null;
    const hook = pickHook(c, 'app');
    return {
      pillar: c.pillar, formatName: 'teaser', hook, format: 'image', bankIds: [b.id],
      slides: [{ type: 'teaser', screenLabel: b.screenLabel, screenText: b.screenText, title: b.title, body: b.body }],
      caption: [hook, b.title, b.body, 'SameDay is still in development. Follow along for a question a day in the meantime.'].join('\n\n'),
      hashtags: tags(c, 'app'),
      alt: `An illustration of a phone with the SameDay app, next to the text: ${b.title} ${b.body}`,
    };
  },
  // ---- Reels ----
  round: (c) => {
    const pref = c.pillar === 'humor' ? CONFIG.funnyCats : CONFIG.conversationCats;
    const cats = pref.map((id) => ({ id, qs: freeQ(c, (q) => q.category === id && q.minAge <= 6) })).filter((x) => x.qs.length >= 3).sort(byHash(c.seed));
    if (!cats.length) return null;
    const qs = cats[0].qs.slice(0, 3);
    const name = category(cats[0].id).name.en;
    const hook = pickFrom(c, ['Three questions, one evening.', 'Three questions for tonight.', 'Your next three dinners, sorted.', 'Three questions. Pick one tonight.', 'Save this for the next three dinners.']);
    return {
      pillar: c.pillar === 'humor' ? 'humor' : 'conversation', formatName: 'round', hook, title: `Three questions: ${name}`, cover: 1,
      scenes: [
        { type: 'hook', overline: name, text: hook, doodle: 'SparkleCluster', duration: 2.5 },
        ...qs.map((q, i) => ({ type: 'question', questionId: q.id, overline: `Question ${i + 1}`, layout: ['plain', 'card', 'center'][i], duration: 3.5 })),
        { type: 'hook', text: 'Which one will you ask?', doodle: 'Squiggle', duration: 2.5 },
        { type: 'end', duration: 3 },
      ],
      caption: [`Three questions for your table, from the ${name.replace(/^The /, '')} set.`, ...qs.map((q) => q.text.en), 'Which one will you ask tonight?'].join('\n\n'),
      hashtags: tags(c, c.pillar === 'humor' ? 'humor' : 'conversation'),
    };
  },
  keepTalking: (c, m) => {
    const q = m ? qById.get(m.questionId) : freeQ(c, (x) => CONFIG.conversationCats.includes(x.category) && (x.followUps?.en?.length ?? 0) >= 2)[0];
    if (!q || (q.followUps?.en?.length ?? 0) < 2) return null;
    const ups = q.followUps.en;
    const hook = m ? `${m.name}. A question for tonight.` : pickFrom(c, ['The first answer is rarely the whole story.', 'Ask this tonight. Then ask one more.', 'One question is the start, not the end.', 'Did your child just say “fine”? Try this.', 'For when dinner goes quiet.', 'This question opens the door. These keep it open.']);
    return {
      pillar: 'conversation', formatName: 'keepTalking', hook, title: m ? `${m.name}: ${q.text.en}` : 'Keep talking a little longer', cover: 1, ...(m ? { momentId: m.id } : {}),
      scenes: [
        { type: 'hook', text: hook, doodle: 'Squiggle', duration: 3 },
        { type: 'question', questionId: q.id, layout: 'card', duration: 3.5 },
        ...ups.map((_, i) => ({ type: 'followup', questionId: q.id, count: i + 1, duration: i === ups.length - 1 ? 3.5 : 2.5 })),
        { type: 'table', text: 'Small conversations. Big memories.', size: 28, scale: 1.2, duration: 3 },
        { type: 'end', duration: 3 },
      ],
      caption: [q.text.en, 'That is where it starts. Then keep going:', ups.map((u) => `"${u}"`).join('\n'), 'Small conversations. Big memories. Try it at your table tonight.'].join('\n\n'),
      hashtags: tags(c, 'conversation'),
    };
  },
  yearReel: (c) => {
    const q = freeQ(c, (q) => CONFIG.yearCats.includes(q.category))[0];
    if (!q) return null;
    const y = new Date(c.date + 'T00:00:00Z').getUTCFullYear();
    return {
      pillar: 'emotional', formatName: 'yearReel', hook: 'Ask it once. Ask it again next year.', title: 'Same question, one year later', cover: 1,
      scenes: [
        { type: 'hook', text: 'Ask it once. Ask it again next year.', duration: 2.5 },
        { type: 'question', questionId: q.id, overline: 'Same question', layout: 'center', duration: 3.5 },
        { type: 'year', year: String(y), overline: 'This year', text: 'Everyone answers in their own way.', duration: 3 },
        { type: 'year', year: String(y + 1), overline: 'Next year', text: 'The question comes back.', doodle: 'SparkleCluster', duration: 3 },
        { type: 'table', italic: 'Same table. Same question. A little older.', scale: 1.3, duration: 3 },
        { type: 'end', duration: 3 },
      ],
      caption: [q.text.en, 'Ask it tonight. Ask it again next year. The question stays the same, the answers grow up.', 'Save this one for a year from now.'].join('\n\n'),
      hashtags: tags(c, 'emotional'),
    };
  },
  momentReel: (c) => {
    const b = freeBank(c, 'moments')[0];
    if (!b) return null;
    const punch = b.lines.at(-1);
    return {
      pillar: 'humor', formatName: 'momentReel', hook: b.title, title: b.title.replace(/:$/, ''), cover: 1, bankIds: [b.id],
      scenes: [
        { type: 'hook', icon: 'family', accent: 'ochre', text: b.title, duration: 2.5 },
        { type: 'lines', overline: 'Family life', title: b.title, lines: b.lines.slice(0, -1), punch, duration: 6.5 },
        { type: 'hook', text: 'Tell us we are not the only ones.', doodle: 'Squiggle', duration: 2.5 },
        { type: 'end', cta: 'Follow for a question a day.', sub: 'Send this to someone at your table.', duration: 3 },
      ],
      caption: [b.title, b.lines.join('\n'), 'Tell us below which one happens at your table.', 'Send this to someone who gets it.'].join('\n\n'),
      hashtags: tags(c, 'humor'),
    };
  },
  quoteReel: (c) => {
    const b = freeBank(c, 'quotes')[0];
    if (!b) return null;
    const hook = pickFrom(c, ['Read this before dinner tonight.', 'For every parent at a busy table.', 'For the evenings that feel too busy to talk.', 'A small thought before dinner.', 'For the parent reading this at the end of a long day.']);
    const q = freeQ(c, (x) => CONFIG.deepCats.includes(x.category) && x.minAge <= 6)[0];
    return {
      pillar: 'emotional', formatName: 'quoteReel', hook, title: b.text, cover: 1, bankIds: [b.id],
      scenes: [
        { type: 'hook', text: hook, duration: 2.5 },
        { type: 'quote', overline: 'A small thought', text: b.text, background: 'ink', duration: 5 },
        ...(q ? [{ type: 'question', questionId: q.id, layout: 'low', overline: 'Ask it tonight', duration: 3.5 }] : []),
        { type: 'end', cta: 'Follow for a question a day.', sub: 'Save this for a tired evening.', duration: 3 },
      ],
      caption: [hook, b.text, q ? `A question for tonight: ${q.text.en}` : null, 'Save this for a tired evening, or send it to someone at your table.'].filter(Boolean).join('\n\n'),
      hashtags: tags(c, 'emotional'),
    };
  },
  challengeReel: (c) => {
    const b = freeBank(c, 'challenges')[0];
    if (!b) return null;
    const hook = pickFrom(c, ['Try this at dinner tonight.', 'Tonight’s table challenge.', 'A small game for tonight’s table.', 'Make dinner a little game tonight.', 'One table, everyone plays.']);
    return {
      pillar: 'interactive', formatName: 'challengeReel', hook, title: b.title, cover: 1, bankIds: [b.id],
      scenes: [
        { type: 'hook', icon: 'dice', accent: 'sky', overline: b.title, text: hook, duration: 2.5 },
        { type: 'lines', title: b.title, numbered: true, lines: b.rules, duration: 5.5 },
        { type: 'hook', text: b.footer, doodle: 'StarScatter', duration: 2.5 },
        { type: 'end', cta: 'Follow for a question a day.', sub: 'Save it for dinner.', duration: 3 },
      ],
      caption: [hook, `${b.title}.`, b.rules.map((r, i) => `${i + 1}. ${r}`).join('\n'), b.footer, 'Tell us below how it went at your table.'].join('\n\n'),
      hashtags: tags(c, 'interactive'),
    };
  },
  dilemmaReel: (c) => {
    const qs = freeQ(c, (q) => q.category === 'dilemmas' && CONFIG.dilemmaOptions[q.id]).slice(0, 3);
    if (qs.length < 3) return null;
    return {
      pillar: 'interactive', formatName: 'dilemmaReel', hook: 'Pick a side. Quickly.', title: 'Would you rather, dinner edition', cover: 1,
      scenes: [
        { type: 'hook', text: 'Pick a side. Quickly.', doodle: 'StarScatter', duration: 2.5 },
        ...qs.map((q) => ({ type: 'dilemma', questionId: q.id, options: CONFIG.dilemmaOptions[q.id], duration: 4 })),
        { type: 'hook', text: 'Now ask why.', duration: 2.5 },
        { type: 'end', duration: 3 },
      ],
      caption: ['Three quick choices for your table.', ...qs.map((q) => q.text.en), 'Tell us below which side you picked.'].join('\n\n'),
      hashtags: tags(c, 'interactive'),
    };
  },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (k) => (process.argv.indexOf(k) > -1 ? process.argv[process.argv.indexOf(k) + 1] : undefined);
  const { autos, calendar, queue, history, pillarCount } = plan({ days: arg('--days') ? +arg('--days') : 35, start: arg('--start') });
  const note = 'Gegenereerd door generator/planner.mjs. Status staat in content/queue.json; niets wordt gepubliceerd zonder goedkeuring én PUBLISHING_ENABLED.';
  writeFileSync(join(SM_DIR, 'content/planned.json'), JSON.stringify({ $comment: note, posts: autos.filter((p) => p.slides), reels: autos.filter((p) => p.scenes) }, null, 2) + '\n');
  writeFileSync(join(SM_DIR, 'content/calendar.json'), JSON.stringify({ $comment: note, timezone: 'UTC', days: calendar }, null, 2) + '\n');
  saveQueue(queue);
  saveHistory(history);
  const total = Object.values(pillarCount).reduce((a, b) => a + b, 0);
  const stock = stockDays(queue.items);
  if (stock < MIN_STOCK_DAYS) console.warn(`LET OP: goedgekeurde voorraad ${stock} dag(en), minimum is ${MIN_STOCK_DAYS}. Beoordeel de openstaande items.`);
  console.log(`${calendar.length} dagen in de kalender (${calendar[0]?.date} t/m ${calendar.at(-1)?.date}); mix: ${Object.entries(pillarCount).map(([k, v]) => `${k} ${Math.round((100 * v) / total)}%`).join(', ')}`);
}
