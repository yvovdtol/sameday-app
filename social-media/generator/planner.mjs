#!/usr/bin/env node
// Planner: vult de contentkalender aan tot een vast aantal dagen met automatisch gegenereerde concepten.
// - Vaste items (content/schedule.json) blijven op hun datum.
// - Lege dagen krijgen een concept volgens het weekritme uit strategie/INSTAGRAM-STRATEGIE.md.
// - Vragen komen letterlijk uit docs/content/questions.json; een vraag wordt niet herhaald binnen de planning.
// - Uitvoer: content/planned.json (status "auto-concept") en content/calendar.json. Niets wordt gepubliceerd.
// Gebruik: node social-media/generator/planner.mjs [--days 30]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { category, CATEGORY_STYLE, library, SM_DIR } from './brand.mjs';

const read = (f) => JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8'));

/** Redactionele keuzes van de Social Media Manager. */
const CONFIG = {
  // Vragen die we op Instagram (nog) niet gebruiken, met reden.
  avoid: {
    'q-st-screens': 'kan belerend overkomen over schermtijd',
    'q-worry': 'te persoonlijk voor een openbare post',
    'q-comfort': 'al in P04',
  },
  // Categorieën voor losse vraagposts.
  questionCategories: ['gratitude', 'feelings', 'dreams', 'family', 'imagination', 'values', 'memories', 'future', 'favorites', 'knowing', 'world', 'humor'],
  statementIcons: {
    'q-st-bedtime': ['bed', 'moon'],
    'q-st-kindness': ['heart', 'idea'],
    'q-st-homework': ['school', 'book'],
    'q-st-pets': ['dog', 'cat'],
    'q-st-dessert': ['cake', 'iceCream'],
  },
  // Weekritme (0 = zondag).
  rhythm: { 0: 'set', 1: 'question', 2: 'set', 3: 'statement', 4: 'young', 5: 'reel', 6: 'question' },
  reelKinds: ['round', 'keepTalking'],
};

const HOOKS = ['A question for tonight’s table.', 'Something to ask over dinner tonight.', 'Tonight, try this one.', 'One question. Everyone gets a turn.', 'A small question for a slow evening.'];
const CTAS = ['Save it for dinner.', 'Try it at your table tonight.', 'Save this for a quiet evening.', 'Ask it tonight and listen.'];

const hash = (s) => parseInt(createHash('sha256').update(s).digest('hex').slice(0, 8), 16);
const pick = (arr, seed) => arr[hash(seed) % arr.length];
const byHash = (seed) => (a, b) => hash(seed + a.id) - hash(seed + b.id);
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function plan({ days = 30 } = {}) {
  const schedule = read('schedule.json').items;
  const posts = read('posts.json').posts;
  const reels = read('reels.json').reels;

  // Alle vragen die al gebruikt worden.
  const used = new Set();
  for (const u of [...posts.flatMap((p) => p.slides), ...reels.flatMap((r) => r.scenes)]) if (u.questionId) used.add(u.questionId);
  const recentCats = [];

  const start = new Date(schedule[0].date + 'T00:00:00Z');
  const fixed = new Map(schedule.map((i) => [i.date, i]));
  const planned = [];
  const calendar = [];
  let n = 0;
  let reelCount = 0;

  const free = (q) => !used.has(q.id) && !CONFIG.avoid[q.id];
  const take = (q) => {
    used.add(q.id);
    recentCats.push(q.category);
  };
  const notRecent = (c) => !recentCats.slice(-5).includes(c);

  for (let d = 0; d < days; d++) {
    const date = new Date(start.getTime() + d * 86400000).toISOString().slice(0, 10);
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
    if (fixed.has(date)) {
      const it = fixed.get(date);
      const src = posts.find((p) => p.id === it.id) ?? reels.find((r) => r.id === it.id);
      const qid = (src.slides ?? src.scenes).find((s) => s.questionId)?.questionId;
      if (qid) recentCats.push(library.questions.find((q) => q.id === qid).category);
      calendar.push({ date, time: it.time, id: it.id, kind: src.scenes ? 'reel' : src.format, pillar: src.pillar, title: src.title ?? firstLine(src.caption), story: it.story, source: 'fixed', status: src.status });
      continue;
    }
    const kind = CONFIG.rhythm[weekday];
    const seed = `${date}:${kind}`;
    const id = `A${String(++n).padStart(2, '0')}`;
    let item;

    if (kind === 'question' || kind === 'young') {
      const pool = library.questions
        .filter((q) => free(q) && CONFIG.questionCategories.includes(q.category) && notRecent(q.category) && (kind !== 'young' || q.young?.en))
        .sort(byHash(seed));
      const q = pool[0];
      take(q);
      const style = CATEGORY_STYLE[q.category];
      const young = q.young?.en;
      const follow = q.followUps?.en?.[0];
      const slides = [{ type: 'question', questionId: q.id, label: 'A question for the table' }];
      if (kind === 'young') slides.push({ type: 'young', questionId: q.id });
      const lines = [pick(HOOKS, seed), q.text.en];
      if (kind === 'young') lines.push(`For the youngest at the table, swipe for the short version: "${young}"`);
      else if (young) lines.push(`For little ones, try: "${young}"`);
      if (follow) lines.push(`Then keep talking: "${follow}"`);
      lines.push(pick(CTAS, seed + 'cta'));
      item = {
        id, pillar: 'tonights-question', format: slides.length > 1 ? 'carousel' : 'image', status: 'auto-concept', accent: style.accent, slides,
        caption: lines.join('\n\n'),
        hashtags: ['#SameDayQuestion', '#DinnerTableTalk', kind === 'young' ? '#QuestionsForKids' : '#ConversationStarters', '#FamilyTime'],
        alt: `A cream card with the SameDay logo and the question: ${q.text.en}${kind === 'young' ? ` A second slide shows the version for young children: ${young}` : ''}`,
      };
    } else if (kind === 'set') {
      const cats = CONFIG.questionCategories
        .filter((c) => notRecent(c))
        .map((c) => ({ id: c, qs: library.questions.filter((q) => q.category === c && free(q)) }))
        .filter((c) => c.qs.length >= 4)
        .sort(byHash(seed));
      const cat = cats[0];
      const qs = cat.qs.sort(byHash(seed)).slice(0, 4);
      qs.forEach(take);
      const c = category(cat.id);
      const style = CATEGORY_STYLE[cat.id];
      item = {
        id, pillar: 'question-set', format: 'carousel', status: 'auto-concept', accent: style.accent,
        slides: [
          { type: 'cover', overline: `Question set · ${c.name.en}`, title: `Four questions about ${lower(c.name.en)}`, doodle: pick(['LeafSprig', 'SparkleCluster', 'EveningCloud', 'StarScatter'], seed) },
          ...qs.map((q, i) => ({ type: 'listItem', n: i + 1, questionId: q.id })),
          { type: 'end', title: 'Pick one. Just one.', body: 'One question is enough for a whole evening. Save the others for later.' },
        ],
        caption: [`Four questions about ${lower(c.name.en)} for your table.`, c.description.en, 'You do not need all four. Pick one, ask it, and give everyone time to answer.', pick(CTAS, seed + 'cta')].join('\n\n'),
        hashtags: ['#SameDayQuestion', '#FamilyDinner', '#ConversationStarters', '#FamilyTime'],
        alt: `Six slides with four questions about ${lower(c.name.en)}, such as: ${qs[0].text.en}`,
      };
    } else if (kind === 'statement') {
      const q = library.questions.filter((x) => x.category === 'statements' && free(x) && CONFIG.statementIcons[x.id]).sort(byHash(seed))[0];
      if (!q) continue;
      take(q);
      item = {
        id, pillar: 'play', format: 'image', status: 'auto-concept',
        slides: [{ type: 'statement', questionId: q.id, icons: CONFIG.statementIcons[q.id] }],
        caption: ['A small debate for your table tonight.', q.text.en, 'Everyone picks a side and gets one minute to explain why. Changing sides is allowed.'].join('\n\n'),
        hashtags: ['#SameDayQuestion', '#DinnerTableTalk', '#FamilyGames', '#ConversationStarters'],
        alt: `A card with a statement and two buttons, Agree and Disagree. ${q.text.en}`,
      };
    } else if (kind === 'reel') {
      const reelKind = CONFIG.reelKinds[reelCount++ % CONFIG.reelKinds.length];
      if (reelKind === 'round') {
        const cats = CONFIG.questionCategories
          .filter((c) => notRecent(c))
          .map((c) => ({ id: c, qs: library.questions.filter((q) => q.category === c && free(q) && q.minAge <= 6) }))
          .filter((c) => c.qs.length >= 3)
          .sort(byHash(seed));
        const cat = cats[0];
        const qs = cat.qs.sort(byHash(seed)).slice(0, 3);
        qs.forEach(take);
        const name = category(cat.id).name.en;
        item = {
          id, title: `Three questions: ${name}`, pillar: 'play', status: 'auto-concept', transition: 'slideleft', cover: 0,
          hook: 'Three questions, one evening.',
          scenes: [
            { type: 'title', overline: name, text: 'Three questions for tonight.', size: 42, doodle: 'SparkleCluster', doodleScale: 1.4, duration: 2.5 },
            ...qs.map((q, i) => ({ type: 'question', questionId: q.id, overline: `Question ${i + 1}`, duration: 3.5 })),
            { type: 'title', text: 'Which one will you ask?', size: 44, doodle: 'Squiggle', duration: 2.5 },
            { type: 'end', duration: 2.5 },
          ],
          caption: [`Three questions for your table, from the ${name} set.`, ...qs.map((q) => q.text.en), 'Which one will you ask tonight?'].join('\n\n'),
          hashtags: ['#SameDayQuestion', '#ConversationStarters', '#FamilyDinner', '#FamilyTime'],
        };
      } else {
        const q = library.questions
          .filter((x) => free(x) && CONFIG.questionCategories.includes(x.category) && (x.followUps?.en?.length ?? 0) >= 2 && notRecent(x.category))
          .sort(byHash(seed))[0];
        take(q);
        const ups = q.followUps.en;
        item = {
          id, title: 'Keep talking a little longer', pillar: 'question-set', status: 'auto-concept', transition: 'fade', cover: 1,
          hook: 'The first answer is rarely the whole story.',
          scenes: [
            { type: 'title', text: 'The first answer is rarely the whole story.', size: 36, doodle: 'Squiggle', duration: 3 },
            { type: 'question', questionId: q.id, duration: 3.5 },
            ...ups.map((_, i) => ({ type: 'followup', questionId: q.id, count: i + 1, duration: i === ups.length - 1 ? 3.5 : 2.5 })),
            { type: 'table', text: 'Small conversations. Big memories.', size: 28, scale: 1.2, duration: 3 },
            { type: 'end', duration: 2.5 },
          ],
          caption: [q.text.en, `That is where it starts. Then: ${ups.map((u) => lower(u)).join(' ')}`, 'Small conversations. Big memories. Try it at your table tonight.'].join('\n\n'),
          hashtags: ['#SameDayQuestion', '#ConversationStarters', '#QuestionsForKids', '#FamilyTime'],
        };
      }
    }
    planned.push(item);
    const isReel = !!item.scenes;
    calendar.push({
      date, time: '15:00Z', id, kind: isReel ? 'reel' : item.format, pillar: item.pillar,
      title: item.title ?? firstLine(item.caption), story: !isReel && item.slides.some((s) => s.questionId), source: 'auto', status: item.status,
    });
  }
  return { planned, calendar };
}

function firstLine(caption) {
  return caption.split('\n')[0];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--days');
  const { planned, calendar } = plan({ days: i > -1 ? +process.argv[i + 1] : 30 });
  const note = 'Gegenereerd door generator/planner.mjs. Status auto-concept = automatisch voorstel, wacht op beoordeling; niets wordt gepubliceerd.';
  writeFileSync(join(SM_DIR, 'content/planned.json'), JSON.stringify({ $comment: note, posts: planned.filter((p) => p.slides), reels: planned.filter((p) => p.scenes) }, null, 2) + '\n');
  writeFileSync(join(SM_DIR, 'content/calendar.json'), JSON.stringify({ $comment: note, timezone: 'UTC', days: calendar }, null, 2) + '\n');
  console.log(`${calendar.length} dagen gepland: ${calendar.filter((c) => c.source === 'fixed').length} vast, ${planned.length} automatisch`);
}
