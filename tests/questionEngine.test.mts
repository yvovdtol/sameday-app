import { questionForDay, activeHoliday, exampleQuestions, questionText, upcomingHolidays, RESURFACE_DAYS } from '@/domain/questionEngine';
import { DEFAULT_SETTINGS } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { addDays, daysBetween, dateLocaleTag, formatDate } from '@/utils/date';
import type { Entry, Family, Settings } from '@/domain/types';

const fam: Family = { id: 'f', name: 'x', createdAt: '2020-01-01', members: [
  { id: 'a', firstName: 'A', birthDate: '1985-01-01', avatar: 'cat', role: 'parent' },
  { id: 'b', firstName: 'B', birthDate: '2021-06-01', avatar: 'initial', role: 'child' } ] };
let ok = true;
const check = (c: boolean, m: string) => { if (!c) ok = false; console.log(c ? 'ok  ' : 'FAIL', m); };

// 1. Categories really limit rotation
const onlyDreams: Settings = { ...DEFAULT_SETTINGS, categories: ['dreams'] };
const cats = new Set<string>();
for (let i = 0; i < 120; i++) cats.add(questionForDay(addDays('2026-02-01', i), fam, onlyDreams, []).question.category);
check([...cats].every((c) => c === 'dreams'), `only dreams category → ${[...cats]}`);

// 2. Holidays per country; holiday questions optional
const nl: Settings = { ...DEFAULT_SETTINGS };
check(questionForDay('2026-12-05', fam, nl, []).reason === 'holiday', 'Sinterklaas question in NL');
check(questionForDay('2026-12-05', fam, { ...nl, categories: nl.categories.filter((c) => c !== 'holidays') }, []).reason !== 'holiday', 'holiday questions off → no holiday question');
check(activeHoliday('2026-12-05', { ...nl, country: 'FR' })?.id !== 'sinterklaas', 'no Sinterklaas in France');
check(activeHoliday('2026-04-23', { ...nl, country: 'TR' })?.id === 'childrens-day-tr', 'TR children day 04-23');
check(activeHoliday('2026-10-12', { ...nl, country: 'CA' })?.id === 'thanksgiving-ca', 'Canadian Thanksgiving 2026-10-12');
check(activeHoliday('2026-11-26', { ...nl, country: 'US' })?.id === 'thanksgiving', 'US Thanksgiving 2026-11-26');
check(activeHoliday('2026-05-10', nl)?.nameKey === 'mothersDay', 'NL Mother’s Day 2026-05-10');
check(activeHoliday('2026-03-15', { ...nl, country: 'GB' })?.nameKey === 'mothersDay', 'UK Mothering Sunday 2026-03-15');
check(activeHoliday('2026-03-19', { ...nl, country: 'ES' })?.nameKey === 'fathersDay', 'ES Father’s Day 03-19');
check(activeHoliday('2026-05-31', { ...nl, country: 'FR' })?.nameKey === 'mothersDay', 'FR Fête des mères 2026-05-31');
console.log('     upcoming NL from 2026-12-08:', upcomingHolidays('2026-12-08', nl).map((u) => `${u.holiday.id}+${u.inDays}d`).join(', '));

// 3. Resurfacing
const older: Family = { ...fam, members: [fam.members[0], { ...fam.members[1], birthDate: '2015-06-01' }] };
const simulate = (start: string, step: number, n: number, f: Family = fam) => {
  const list: Entry[] = []; const reasons: Record<string, number> = {}; let d = start;
  for (let i = 0; i < n; i++) {
    const q = questionForDay(d, f, { ...nl, resurfaceAfter: 'year' }, list);
    reasons[q.reason] = (reasons[q.reason] ?? 0) + 1;
    list.push({ id: String(i), date: d, questionId: q.question.id, speakingOrder: [], answers: [] });
    d = addDays(d, step);
  }
  const gaps: number[] = []; const last = new Map<string, string>();
  for (const e of list) {
    const p = last.get(e.questionId);
    if (p && !QUESTIONS_BY_ID[e.questionId].holiday) gaps.push(daysBetween(p, e.date));
    last.set(e.questionId, e.date);
  }
  return { reasons, gaps };
};
const daily = simulate('2025-01-01', 1, 500, older);
console.log('     daily, 500 days:', daily.reasons, `repeat gaps min ${Math.min(...daily.gaps)} max ${Math.max(...daily.gaps)}`);
const weekly = simulate('2025-01-06', 7, 160, older);
const nonAnniv = weekly.gaps.filter((g) => g !== 364 && g !== 365);
check(nonAnniv.every((g) => g >= RESURFACE_DAYS.year), `weekly rhythm: every repeat ≥ ${RESURFACE_DAYS.year} days (min ${Math.min(...weekly.gaps)}, max ${Math.max(...weekly.gaps)})`);
console.log('     weekly reasons:', weekly.reasons);

// 4. Language independence
check(questionText('q-superpower', 'tr') !== questionText('q-superpower', 'nl'), 'same id, wording per language');
check(questionText('q-retired-xyz', 'de') === 'q-retired-xyz', 'unknown id falls back safely');
check(questionText('q-weather', 'fr', 4) !== questionText('q-weather', 'fr', 30), 'young wording for a 4-year-old');

// 5. Examples
console.log('     feelings (youngest 5, es):', exampleQuestions('feelings', fam, nl, 'es'));
console.log('     holidays (TR, islamic, tr):', exampleQuestions('holidays', fam, { ...nl, country: 'TR', traditions: ['secular', 'islamic'] }, 'tr'));

// 6. Migration v1 → v2
const v1 = { onboarded: true, family: { id: 'f', name: 'x', createdAt: '2020', members: [{ id: 'a', firstName: 'A', birthDate: '1990-01-01', avatar: 'sun', role: 'parent' }] },
  settings: { locale: 'nl', frequency: 'daily', categories: ['gratitude'], traditions: ['secular'], region: 'BE', ageAdaptive: true, reminderTime: '18:00' },
  entries: [{ id: 'e', date: '2025-01-01', questionId: 'q-proud', speakingOrder: ['a'], answers: [{ memberId: 'a', ageAtAnswer: 35, answer: 'Op mijn kinderen.' }] }] } as never;
const m = migrateData(v1);
check(m.data.settings.country === 'BE' && !('region' in m.data.settings), 'v1 region BE → country BE');
check(m.data.entries[0].answers[0].answer === 'Op mijn kinderen.' && m.data.family!.members[0].avatar === 'sun' && m.changed, 'answers and avatar untouched');
check(!migrateData(m.data).changed, 'migration is idempotent');

// 7. Dates per country
console.log('     dates:', [['en', 'US'], ['en', 'GB'], ['tr', 'TR'], ['nl', 'BE'], ['de', 'INT']].map(([l, c]) => formatDate('2026-12-08', dateLocaleTag(l as never, c))).join(' | '));
// 5. Look-back rhythm: none in the first half year, never two in a row,
//    about 1 in 7 days after half a year and about 1 in 4 around a year.
{
  const half: Settings = { ...nl, resurfaceAfter: 'halfYear', categories: nl.categories.filter((c) => c !== 'holidays' && c !== 'special') };
  const list: Entry[] = []; const back: boolean[] = []; let d = '2025-01-01';
  for (let i = 0; i < 730; i++) {
    const q = questionForDay(d, older, half, list);
    back.push(q.reason === 'returning' || q.reason === 'anniversary');
    list.push({ id: String(i), date: d, questionId: q.question.id, speakingOrder: [], answers: [] });
    d = addDays(d, 1);
  }
  const share = (a: number, b: number) => back.slice(a, b).filter(Boolean).length / (b - a);
  check(back.slice(0, 182).every((x) => !x), 'no look-backs in the first half year');
  check(!back.some((x, i) => x && back[i - 1]), 'never two look-backs in a row');
  const mid = share(182, 330), year = share(330, 730);
  check(mid > 0.08 && mid < 0.2, `about 1 in 7 after half a year (${mid.toFixed(2)})`);
  check(year > 0.15 && year < 0.3, `about 1 in 4 from a year (${year.toFixed(2)})`);
}

// 6. Moments of the year: season starts per hemisphere, quarterly look-back,
//    switchable, never on the eve, holidays first. School days are family days.
{
  const m = questionForDay('2027-03-20', fam, nl, []);
  check(m.reason === 'holiday' && m.holiday?.nameKey === 'spring' && m.question.id.startsWith('m-spring'), `spring in NL: ${m.question.id}`);
  check(questionForDay('2027-03-19', fam, nl, []).holiday?.nameKey !== 'spring', 'no moment on the eve');
  check(questionForDay('2027-03-20', fam, { ...nl, country: 'AU' }, []).holiday?.nameKey === 'autumn', 'autumn in Australia on 20 March');
  check(questionForDay('2027-03-20', fam, { ...nl, country: 'SR' }, []).holiday?.moment !== true, 'no seasons near the equator');
  check(questionForDay('2027-06-30', fam, { ...nl, country: 'FR' }, []).question.id.startsWith('m-quarter'), 'quarterly look-back');
  check(questionForDay('2027-03-20', fam, { ...nl, categories: nl.categories.filter((c) => c !== 'moments') }, []).holiday?.moment !== true, 'moments off → no moment');
  const springs = new Set([2027, 2028, 2029, 2030].map((y) => questionForDay(`${y}-03-20`, fam, nl, []).question.id));
  check(springs.size === 4, `season questions take turns per year (${[...springs].join(', ')})`);
  const quarters = new Set([2027, 2028].flatMap((y) => ['03-31', '06-30', '09-30'].map((d) => questionForDay(`${y}-${d}`, fam, { ...nl, country: 'FR' }, []).question.id)));
  check(quarters.size === 6, `quarterly questions all different over two years (${quarters.size})`);
  const school = questionForDay('2027-08-30', fam, nl, [], { specialDays: [{ id: 'x', kind: 'schoolStart', title: '', date: '08-30' }] });
  check(school.reason === 'special' && school.question.id.startsWith('q-school-start'), `school start: ${school.question.id}`);
  const end = questionForDay('2027-07-09', fam, nl, [], { specialDays: [{ id: 'y', kind: 'schoolEnd', title: '', date: '07-09' }] });
  check(end.question.id.startsWith('q-school-end'), `school end: ${end.question.id}`);
  const migrated = migrateData({ onboarded: true, family: fam, settings: { ...nl, catalogVersion: 2, categories: nl.categories.filter((c) => c !== 'moments' && c !== 'humor') }, entries: [], highlights: [], specialDays: [], questionOverrides: {} } as any).data.settings;
  check(migrated.categories.includes('moments') && !migrated.categories.includes('humor'), 'moments switched on once; earlier choices kept');
}

process.exit(ok ? 0 : 1);
