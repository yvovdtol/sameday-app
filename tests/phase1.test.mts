import { questionForDay, alternativeQuestion, speakingOrder, followUpsFor, isQuestionDay, nextQuestionDay, eligibleQuestions } from '@/domain/questionEngine';
import { familyStats, milestones, momentDays } from '@/domain/stats';
import { DEFAULT_SETTINGS } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import { createTranslator } from '@/i18n';
import { QUESTION_CATALOG } from '@/content/questions';
import { frequencyFor } from '@/domain/options';
import { addDays } from '@/utils/date';
import type { AppData, Entry, Family, Settings } from '@/domain/types';

let ok = true;
const check = (c: boolean, m: string) => { if (!c) ok = false; console.log(c ? 'ok  ' : 'FAIL', m); };
const fam: Family = { id: 'f', name: 'De Vries', createdAt: '2025-01-10', members: [
  { id: 'a', firstName: 'A', birthDate: '1985-01-01', avatar: 'cat', role: 'parent' },
  { id: 'b', firstName: 'B', birthDate: '1987-01-01', avatar: 'fox', role: 'parent' },
  { id: 'c', firstName: 'C', birthDate: '2019-06-01', avatar: 'owl', role: 'child' } ] };
const S: Settings = { ...DEFAULT_SETTINGS };

// Plurals
for (const l of ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const) {
  const t = createTranslator(l);
  const one = t('family.statMoments', { count: 1 }), many = t('family.statMoments', { count: 5 });
  check(!one.includes('{') && !many.includes('{') && (one !== many || l === 'tr'), `[${l}] plural: "${one}" / "${many}"`);
}
check(createTranslator('nl')('memories.subtitle', { count: 1 }).includes('1 avond'), 'nl "1 avond" singular: ' + createTranslator('nl')('memories.subtitle', { count: 1 }));

// Stats: unique days, no double counting
const e = (date: string, q: string, answers: [string, string][], extra: Partial<Entry> = {}): Entry => ({ id: date + q, date, questionId: q, speakingOrder: answers.map((x) => x[0]), answers: answers.map(([memberId, answer]) => ({ memberId, answer, ageAtAnswer: 5 })), ...extra });
const data: AppData = { onboarded: true, family: fam, settings: S, specialDays: [], questionOverrides: {},
  entries: [e('2025-02-01', 'q-brave', [['a', 'x'], ['c', 'y']]), e('2025-02-02', 'q-animal', [['a', ''], ['c', '']]), e('2026-02-01', 'q-brave', [['a', 'z'], ['c', 'w']])],
  highlights: [{ date: '2025-02-01', memberId: 'a', text: 'zon' }, { date: '2025-02-03', memberId: 'c', text: 'ijsje', favorite: true }] };
const st = familyStats(data);
check(st.moments === 3, `moments = unique days with answer/highlight: ${st.moments}`);
check(st.answers === 4, `answers counted: ${st.answers}`);
check(st.highlights === 2 && st.favorites === 1, `highlights ${st.highlights}, favorites ${st.favorites}`);
check(st.returning === 1, `returning questions: ${st.returning}`);
check(st.since === '2025-01-10', `since ${st.since}`);
check(momentDays(data, { from: '2026-01-01' }).length === 1, 'range filter');
// Anniversaries count from the first shared moment (1 Feb 2025), not from the day the family was set up.
const ms = Object.fromEntries(milestones(data, '2026-12-09').map((m) => [m.id, m.date]));
check(ms.firstMoment === '2025-02-01' && ms.firstReturn === '2026-02-01' && ms.year === '2026-02-01' && ms.moments10 === null, 'milestones: ' + JSON.stringify(ms));

// Every question has follow-ups in every language
let missing = 0;
for (const q of QUESTION_CATALOG) for (const l of ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const) if (followUpsFor(q, l, 12).length < 2) missing++;
check(missing === 0, `all questions have ≥2 follow-ups at age 12 (missing ${missing})`);
check(followUpsFor('q-grow-up', 'nl', 4).length === 1 && followUpsFor('q-grow-up', 'nl', 7).length === 3, 'age-aware follow-ups for q-grow-up');
check(followUpsFor('q-grow-up', 'nl', 9)[0] === 'Waarom lijkt je dat zo leuk?', 'user example follow-up');

// Enough regular questions per age band
for (const age of [3, 5, 8, 12]) {
  const f2 = { ...fam, members: [fam.members[0], { ...fam.members[2], birthDate: `${2026 - age}-01-01` }] };
  check(eligibleQuestions(f2, S, '2026-06-01').length >= 25, `age ${age}: ${eligibleQuestions(f2, S, '2026-06-01').length} questions`);
}
// New categories reachable, special questions never in rotation
const seen = new Set<string>(); const ids: string[] = [];
let ents: Entry[] = [];
for (let i = 0; i < 300; i++) {
  const d = addDays('2027-01-15', i);
  const q = questionForDay(d, fam, { ...S, resurfaceAfter: 'year', categories: S.categories.filter((c) => c !== 'holidays') }, ents).question;
  seen.add(q.category); ids.push(q.id);
  ents.push(e(d, q.id, [['a', 'x']]));
}
check(['humor', 'dilemmas', 'favorites', 'knowing', 'world', 'statements'].every((c) => seen.has(c)), 'new categories in rotation: ' + [...seen].join(','));
check(!seen.has('special'), 'special questions not in rotation');
const pool = eligibleQuestions(fam, { ...S, categories: S.categories.filter((c) => c !== 'holidays') }, '2027-01-15').length;
const firstN = ids.slice(0, pool - 2);
check(new Set(firstN).size === firstN.length, `no repeats before the ${pool} eligible questions are used (${new Set(firstN).size}/${firstN.length})`);

// Special days
const bday = questionForDay('2027-06-01', fam, S, [], { specialDays: [{ id: 's', kind: 'birthday', title: '', date: '06-01', memberId: 'c' }] });
check(bday.question.id === 'q-birthday' && bday.reason === 'special', 'birthday question');
const vac = questionForDay('2027-07-03', fam, S, [], { specialDays: [{ id: 'v', kind: 'vacation', title: 'Frankrijk', date: '2027-07-01', until: '2027-07-14' }] });
check(vac.question.id.startsWith('q-vacation'), 'vacation question ' + vac.question.id);
check(questionForDay('2027-06-01', fam, { ...S, categories: S.categories.filter((c) => c !== 'special') }, [], { specialDays: [{ id: 's', kind: 'birthday', title: '', date: '06-01', memberId: 'c' }] }).reason !== 'special', 'special days off → regular');

// Override + alternative
check(questionForDay('2027-03-03', fam, S, [], { overrides: { '2027-03-03': 'q-joke' } }).question.id === 'q-joke', 'chosen question');
const base = questionForDay('2027-03-03', fam, S, []).question;
const alt = alternativeQuestion('2027-03-03', fam, S, [], [base.id]);
check(!!alt && alt.id !== base.id, `alternative ${alt?.id} ≠ ${base.id}`);

// Speaking order rotates who starts
const order = (d: string, ents2: Entry[]) => speakingOrder(fam.members, d, 0, ents2).map((m) => m.id);
let hist: Entry[] = []; const starters: string[] = [];
for (let i = 0; i < 6; i++) { const d = addDays('2027-01-01', i); const o = order(d, hist); starters.push(o[0]); hist.push({ ...e(d, 'q-brave', []), speakingOrder: o }); }
check(new Set(starters.slice(0, 3)).size === 3 && starters[0] !== starters[1], 'different starter each day: ' + starters.join(''));

// Question days
check(frequencyFor([1, 2, 3, 4, 5]) === 'weekdays' && frequencyFor([1, 2]) === 'custom', 'frequency from days');
check(!isQuestionDay('2026-12-12', [1, 3, 5]) && nextQuestionDay('2026-12-12', [1, 3, 5]) === '2026-12-14', 'next question day');

// Migration keeps data
const old = JSON.parse(JSON.stringify(data));
delete old.specialDays; delete old.questionOverrides; delete old.settings.days; delete old.settings.catalogVersion;
old.settings.categories = ['gratitude', 'dreams']; old.settings.frequency = 'weekends';
const m = migrateData(old).data;
check(m.entries.length === 3 && m.highlights.length === 2, 'migration keeps memories');
check(m.settings.days.join() === '0,5,6' && m.settings.categories.includes('humor') && m.settings.categories.includes('gratitude') && !m.settings.categories.includes('feelings'), 'migration: days from frequency, new categories added, own choices kept');
check(Array.isArray(m.specialDays) && typeof m.questionOverrides === 'object', 'migration adds new collections');
check(migrateData(m).changed === false, 'migration idempotent');

console.log(ok ? '\nALL OK' : '\nFAILURES'); if (!ok) process.exit(1);
