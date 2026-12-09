import { shareMessage } from '@/domain/share';
import { familyPreferences, categoryWeight, weightedPick } from '@/domain/preferences';
import { questionForDay } from '@/domain/questionEngine';
import { DEFAULT_SETTINGS, createDemoData } from '@/data/demoFamily';
import { createTranslator } from '@/i18n';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { questionText } from '@/domain/questionEngine';
import { addDays } from '@/utils/date';
import { displayLink, LINKS } from '@/config/links';
import type { Entry, QuestionFeedback } from '@/domain/types';

let ok = true;
const check = (c: boolean, m: string) => { if (!c) ok = false; console.log(c ? 'ok  ' : 'FAIL', m); };

// feedbackDelta is in services (imports AsyncStorage) – reimplemented check via module text is not needed; test the pure function by copy:
const { feedbackDelta } = await import('@/services/feedback').catch(() => ({ feedbackDelta: null as any }));
if (feedbackDelta) {
  const d = (a?: QuestionFeedback, b?: QuestionFeedback) => JSON.stringify(feedbackDelta(a, b));
  check(d(undefined, 'up') === '{"up":1,"down":0}', 'new up vote');
  check(d('up', 'down') === '{"up":-1,"down":1}', 'changed vote moves a count, no double counting');
  check(d('down', undefined) === '{"up":0,"down":-1}', 'removed vote');
  check(d('up', 'up') === '{"up":0,"down":0}', 'same vote: nothing');
} else console.log('skip feedbackDelta (AsyncStorage not loadable in node)');

// Share text: only the question + invitation
check(LINKS.download === null && displayLink(null) === null, 'no download link configured → none used');
const demo = createDemoData({ locale: 'nl', country: 'NL', traditions: ['secular'] });
for (const l of ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const) {
  const t = createTranslator(l);
  const q = questionText(QUESTIONS_BY_ID['q-superpower'], l);
  const texts = { intro: t('share.intro'), invite: t('share.invite'), inviteLink: t('share.inviteLink'), slogan: t('common.slogan') };
  const m = shareMessage(q, texts, null);
  const names = demo.family!.members.map((x) => x.firstName).concat(demo.family!.name);
  const answers = demo.entries.flatMap((e) => e.answers.map((a) => a.answer)).filter((a) => a && a.length > 3);
  const leaks = [...names, ...answers, ...demo.highlights.map((h) => h.text)].filter((x) => m.includes(x));
  check(m.includes(q) && !m.includes('http') && !m.includes('{') && leaks.length === 0, `[${l}] message has the question, no link, no personal data`);
  if (l === 'nl') console.log('---\n' + m + '\n---');
  const withLink = shareMessage(q, texts, 'https://example.org/app');
  check(withLink.includes('https://example.org/app'), `[${l}] link added once configured`);
}

// Preferences
check(weightedPick(['a', 'b', 'c'], () => 1, 0.5) === 'b' && weightedPick(['a', 'b', 'c'], () => 1, 0.99) === 'c', 'equal weights = plain pick');
const fam = demo.family!;
const S = { ...DEFAULT_SETTINGS, categories: DEFAULT_SETTINGS.categories.filter((c) => c !== 'holidays' && c !== 'special') };
function run(fb: (q: string) => QuestionFeedback | undefined) {
  const ents: Entry[] = []; const cats = new Map<string, number>();
  for (let i = 0; i < 60; i++) {
    const d = addDays('2027-01-01', i);
    const q = questionForDay(d, fam, S, ents).question;
    cats.set(q.category, (cats.get(q.category) ?? 0) + 1);
    ents.push({ id: d, date: d, questionId: q.id, speakingOrder: ['x'], answers: [{ memberId: 'x', answer: 'a', ageAtAnswer: 9 }], feedback: fb(q.id) });
  }
  return { cats, ents };
}
const base = run(() => undefined);
const humorDown = run((id) => (QUESTIONS_BY_ID[id].category === 'humor' ? 'down' : QUESTIONS_BY_ID[id].category === 'dreams' ? 'up' : undefined));
console.log('humor', base.cats.get('humor'), '→', humorDown.cats.get('humor'), '| dreams', base.cats.get('dreams'), '→', humorDown.cats.get('dreams'));
check((humorDown.cats.get('humor') ?? 0) > 0, 'disliked category still asked (never switched off)');
check((humorDown.cats.get('humor') ?? 0) <= (base.cats.get('humor') ?? 0), 'disliked category not more often');
const p = familyPreferences(humorDown.ents);
check(categoryWeight(p, 'humor') >= 0.4 && categoryWeight(p, 'dreams') <= 2, 'weights bounded');

console.log(ok ? '\nALL OK' : '\nFAILURES'); if (!ok) process.exit(1);
