/**
 * Warm, calm notifications (src/domain/notificationPlan.ts), tested with
 * simulated dates, activity and milestones: less is more.
 */
import { createDemoData } from '@/data/demoFamily';
import { migrateData } from '@/data/migrate';
import {
  notificationKinds,
  freeDayFor,
  mergeNoteLog,
  NOTE_VARIANTS,
  planNotes,
  type PlannedNote,
  type PlanOptions,
} from '@/domain/notificationPlan';
import { questionForDay } from '@/domain/questionEngine';
import { milestoneLabel, milestones, momentMilestoneCounts } from '@/domain/stats';
import type { AppData, Entry, Settings } from '@/domain/types';
import { QUESTION_CATALOG } from '@/content/questions/catalog';
import { createTranslator } from '@/i18n';
import { addDays, daysBetween, toISODate } from '@/utils/date';

let ok = true;
const check = (c: boolean, m: string) => {
  if (!c) ok = false;
  console.log(c ? 'ok  ' : 'FAIL', m);
};

const LOCALES = ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const;
const QUIET: Settings['categories'] = ['gratitude', 'feelings', 'dreams', 'family', 'imagination'];
const regular = QUESTION_CATALOG.filter((q) => !q.holiday && QUIET.includes(q.category));

/** A family with one shared moment on each of `days` (yyyy-mm-dd). */
function family(days: string[], settings: Partial<Settings> = {}): AppData {
  const demo = createDemoData({ locale: 'nl', country: 'NL', traditions: ['secular'] });
  const member = demo.family!.members[0].id;
  const entries: Entry[] = days.map((date, i) => ({
    id: `e${i}`,
    date,
    questionId: regular[i % regular.length].id,
    speakingOrder: [member],
    answers: [{ memberId: member, answer: 'Iets moois' }],
  }));
  return {
    ...demo,
    onboarded: true,
    family: { ...demo.family!, createdAt: `${days[0] ?? '2027-03-01'}T12:00:00.000Z` },
    entries,
    highlights: [],
    specialDays: [],
    questionOverrides: {},
    settings: { ...demo.settings, notifications: true, categories: QUIET, ageAdaptive: false, reminderTime: '18:00', ...settings },
  };
}
const range = (from: string, n: number, step = 1) => Array.from({ length: n }, (_, i) => addDays(from, i * step));
const at = (date: string, time = '10:00') => new Date(`${date}T${time}:00`);
const day = (n: PlannedNote) => toISODate(n.at);
const plan = (data: AppData, now: Date, extra: Partial<PlanOptions> = {}) => planNotes(data, { now, ...extra });

// --- Respecting the settings -----------------------------------------------
{
  const d = family(['2027-03-01']);
  check(plan({ ...d, settings: { ...d.settings, notifications: false } }, at('2027-03-02')).notes.length === 0, 'notifications off → nothing planned');
  check(plan({ ...d, onboarded: false }, at('2027-03-02')).notes.length === 0, 'before onboarding → nothing planned');
  check(plan({ ...d, settings: { ...d.settings, days: [] } }, at('2027-03-02')).notes.length === 0, 'no question days → nothing planned');
}

// --- App-icon badge ---------------------------------------------------------
{
  check(notificationKinds(undefined).badge === true && notificationKinds({ badge: false }).badge === false, 'the badge is on by default and can be switched off');
  const d = family(['2027-03-01']);
  const kept = migrateData({ ...d, settings: { ...d.settings, notifyKinds: { badge: false } } }).data.settings.notifyKinds;
  check(kept?.badge === false, 'switching the badge off survives a restart and a backup');
}

// --- Daily reminders and tapering off --------------------------------------
{
  const d = family(range('2027-03-01', 5)); // active until 5 March
  const notes = plan(d, at('2027-03-05', '20:00')).notes;
  const days = notes.map(day);
  check(new Set(days).size === days.length, 'at most one conversation notification a day');
  check(notes.every((n) => n.at.getHours() === 18 && n.at.getMinutes() === 0), 'always at the chosen time (18:00)');
  const quiet = (n: PlannedNote) => daysBetween('2027-03-05', day(n));
  const first14 = notes.filter((n) => quiet(n) <= 14 && n.kind !== 'comeBack');
  check(first14.length === 14, `every question day for two weeks after the last conversation (${first14.length})`);
  const weekly = notes.filter((n) => quiet(n) > 14 && quiet(n) <= 44 && n.kind !== 'comeBack');
  const weeks = weekly.map((n) => Math.floor((daysBetween('2027-01-04', day(n))) / 7));
  check(weekly.length >= 3 && weekly.length <= 5 && new Set(weeks).size === weeks.length, `then at most once a week (${weekly.length} in days 15–44)`);
  const later = notes.filter((n) => quiet(n) > 44 && quiet(n) < 90 && n.kind !== 'comeBack');
  check(later.length >= 2 && later.length <= 4, `then about every other week (${later.length} in days 45–89)`);
  check(notes.filter((n) => quiet(n) >= 90 && n.kind !== 'comeBack').length === 0, 'after 90 quiet days no daily reminders any more');
  check(notes.length < 40, `well under the iOS limit of 64 scheduled notifications (${notes.length})`);
  const started = plan(d, at('2027-03-06', '10:00'), { startedToday: true }).notes;
  check(!started.some((n) => day(n) === '2027-03-06'), 'nothing today once tonight’s question has been started');
  const weekends = plan(family(['2027-03-06'], { days: [0, 6] }), at('2027-03-06', '20:00')).notes.filter((n) => n.kind !== 'comeBack');
  check(weekends.every((n) => n.at.getDay() === 0 || n.at.getDay() === 6), 'only on the family’s question days');
  // Back to normal as soon as the family talks again.
  const back = family([...range('2027-01-01', 3), '2027-03-20']);
  const normal = plan(back, at('2027-03-20', '20:00')).notes.filter((n) => daysBetween('2027-03-20', day(n)) <= 14 && n.kind !== 'comeBack');
  check(normal.length === 14, 'after a quiet spell, normal reminders again once the family talks');
  check(!plan(back, at('2027-03-20', '20:00')).notes.some((n) => n.id?.startsWith('comeBack') && day(n) < '2027-04-19'), 'the old come-back notes are gone');
}

// --- Come-back notes -------------------------------------------------------
{
  const d = family(range('2027-03-01', 3)); // last moment 3 March
  const notes = plan(d, at('2027-03-10')).notes;
  const back = notes.filter((n) => n.kind === 'comeBack');
  check(back.length === 2 && day(back[0]) === '2027-04-02' && day(back[1]) === '2027-06-01', `come-back notes after 30 and 90 days (${back.map(day).join(', ')})`);
  check(back[0].body.key.startsWith('noteTexts.comeBack30_') && back[1].body.key.startsWith('noteTexts.comeBack90_'), 'different texts for 30 and 90 days');
  check(notes.filter((n) => day(n) === '2027-04-02').length === 1, 'a come-back note replaces the daily reminder that day');
  check(plan(d, at('2027-06-02')).notes.length === 0, 'after the 90-day note nothing more until the family is active again');
  const off = plan({ ...d, settings: { ...d.settings, notifyKinds: { comeBack: false } } }, at('2027-03-10')).notes;
  check(!off.some((n) => n.kind === 'comeBack'), 'come-back notes can be switched off');
}

// --- Milestones ------------------------------------------------------------
{
  // The 10th moment on Tuesday 9 March; planning on the evening of the 9th.
  const d = family(range('2027-02-28', 10));
  const now = at('2027-03-09', '21:00');
  const p1 = plan(d, now);
  const m = p1.notes.filter((n) => n.kind === 'milestone');
  check(m.length === 1 && day(m[0]) === '2027-03-10', `10 moments → a milestone note the next question day (${m.map(day).join(', ')})`);
  check(m[0]?.body.key === 'noteTexts.milestone10' && p1.log.moments10 === '2027-03-10', 'with its own text, and logged');
  check(p1.notes.filter((n) => day(n) === '2027-03-10').length === 1, 'the milestone replaces the daily reminder');
  const p2 = planNotes({ ...d, settings: { ...d.settings, noteLog: p1.log } }, { now: at('2027-03-09', '22:00') });
  check(p2.notes.filter((n) => n.kind === 'milestone').length === 1 && JSON.stringify(p2.log) === JSON.stringify(p1.log), 'planning again keeps it on the same day, no duplicate');
  const p3 = planNotes({ ...d, settings: { ...d.settings, noteLog: p1.log } }, { now: at('2027-03-11', '09:00') });
  check(!p3.notes.some((n) => n.id === 'moments10'), 'once its day has passed it is never sent again');
  const today = planNotes({ ...d, settings: { ...d.settings, noteLog: p1.log } }, { now: at('2027-03-10', '19:00') });
  check(!today.notes.some((n) => n.id === 'moments10') && today.log.moments10 === '2027-03-10', 'after it went out today, it stays logged (no second one)');
  const off = plan({ ...d, settings: { ...d.settings, notifyKinds: { milestones: false } } }, now);
  check(!off.notes.some((n) => n.kind === 'milestone'), 'milestones can be switched off');
}
{
  // Spacing: 10 and 25 reached close together → at least 7 days apart, at most 2 a month.
  const many = family(range('2027-03-01', 25)); // 10th on 10 March, 25th on 25 March
  const log1 = planNotes(many, { now: at('2027-03-10', '21:00') }).log;
  const p = planNotes(many, { now: at('2027-03-25', '21:00'), until: null });
  const withLog = planNotes({ ...many, settings: { ...many.settings, noteLog: { moments10: '2027-03-22' } } }, { now: at('2027-03-25', '21:00') });
  const m25 = withLog.notes.find((n) => n.id === 'moments25');
  check(!!m25 && daysBetween('2027-03-22', day(m25)) >= 7, `a second special note waits at least 7 days (${m25 && day(m25)})`);
  check(!!log1.moments10 && !!p.log.moments25, 'both milestones get a day');
  const crowded = { moments10: '2027-04-01', halfYear: '2027-04-09' };
  const c = planNotes({ ...many, settings: { ...many.settings, noteLog: crowded } }, { now: at('2027-03-25', '21:00') });
  const c25 = c.notes.find((n) => n.id === 'moments25');
  check(!c25 || day(c25).slice(0, 7) !== '2027-04', 'at most two special notes in a calendar month');
}
{
  // After an app update or a restored backup: old milestones are never sent.
  const old = family(range('2026-12-01', 60));
  const p = plan(old, at('2027-03-01', '10:00'));
  check(!p.notes.some((n) => n.kind === 'milestone'), 'milestones reached long ago are not sent afterwards');
  const restoredLog = mergeNoteLog({ moments10: '2027-03-02' }, { moments10: '2027-03-05', moments25: '2027-03-20' });
  check(restoredLog?.moments10 === '2027-03-02' && restoredLog?.moments25 === '2027-03-20', 'restoring a backup keeps the earliest logged day of each note');
  const migrated = migrateData({ ...old, settings: { ...old.settings, noteLog: { moments10: '2027-03-02', bad: 12 as unknown as string, '<x>': '2027-01-01' }, notifyKinds: { daily: false, lookBack: 'yes' as unknown as boolean } } }).data.settings;
  check(JSON.stringify(migrated.noteLog) === '{"moments10":"2027-03-02"}' && JSON.stringify(migrated.notifyKinds) === '{"daily":false}', 'a backup file can only bring well-formed settings');
}

// --- Anniversaries -----------------------------------------------------------
{
  const first = '2026-04-10';
  const d0 = family([first, ...range('2027-03-20', 16)]); // active, first conversation a year ago
  const d = { ...d0, settings: { ...d0.settings, noteLog: { moments10: '2027-03-29' } } };
  const p = plan(d, at('2027-04-05', '10:00'));
  const a = p.notes.find((n) => n.kind === 'anniversary');
  check(!!a && day(a) === '2027-04-10' && a.id === 'year', `a year after the first conversation (${a && day(a)})`);
  check(a?.title.params?.years === 1 && a?.body.params?.count === 17, `with the real number of moments (${a?.body.params?.count})`);
  const t = createTranslator('nl');
  const text = a ? t.dynamic(a.body.key, a.body.params) : '';
  check(/17 momenten/.test(text) && !text.includes('{'), `"${text}"`);
  const two = family(['2025-04-10', ...range('2027-03-20', 16)]);
  const y2 = plan({ ...two, settings: { ...two.settings, noteLog: { moments10: '2027-03-29' } } }, at('2027-04-05', '10:00')).notes.find((n) => n.kind === 'anniversary');
  check(y2?.id === 'years2' && y2.title.params?.years === 2, 'and every following year');
}

// --- Look-backs, holidays and family days --------------------------------------
{
  // A year of conversations: look-back days come up; their note says so.
  const d = family(range('2026-07-01', 258), { resurfaceAfter: 'halfYear' });
  const p = plan(d, at('2027-03-15', '20:00'));
  const look = p.notes.filter((n) => n.kind === 'lookBack');
  const okReason = p.notes.every((n) => {
    if (n.kind === 'comeBack' || n.kind === 'milestone' || n.kind === 'anniversary') return true;
    const r = questionForDay(day(n), d.family, d.settings, d.entries, {}).reason;
    return (n.kind === 'lookBack') === (r === 'returning' || r === 'anniversary');
  });
  check(look.length > 0 && okReason, `a look-back note exactly on look-back days (${look.length} in the plan)`);
  check(look.every((n) => n.title.key === 'noteTexts.lookBackTitle'), 'look-backs have their own title');
  const noLook = plan({ ...d, settings: { ...d.settings, notifyKinds: { lookBack: false } } }, at('2027-03-15', '20:00'));
  check(!noLook.notes.some((n) => n.kind === 'lookBack'), 'look-backs can be switched off (then the normal reminder)');
  const noDaily = plan({ ...d, settings: { ...d.settings, notifyKinds: { daily: false } } }, at('2027-03-15', '20:00'));
  check(noDaily.notes.every((n) => n.kind !== 'daily') && noDaily.notes.some((n) => n.kind === 'lookBack'), 'daily reminders off: look-backs still come');
}
{
  const d = family(range('2027-12-10', 17), { categories: [...QUIET, 'holidays', 'special'] });
  const member = d.family!.members[0];
  const withBirthday: AppData = { ...d, specialDays: [{ id: 'b', kind: 'birthday', title: member.firstName, date: '12-28', memberId: member.id }] };
  const p = plan(withBirthday, at('2027-12-26', '20:00'));
  const ny = p.notes.find((n) => day(n) === '2027-12-31');
  check(ny?.kind === 'holiday' && !!ny.body.keyParams?.name, 'a holiday gets its own text');
  const bday = p.notes.find((n) => day(n) === '2027-12-28');
  const t = createTranslator('nl');
  check(bday?.kind === 'familyDay' && !t.dynamic(bday.body.key).includes(member.firstName), 'a family day: no name on the lock screen');
  const m = family(range('2027-12-21', 10), { categories: [...QUIET, 'holidays'] }); // 10th moment on 30 Dec
  const busy = plan(m, at('2027-12-30', '21:00'));
  const ms = busy.notes.find((n) => n.kind === 'milestone');
  check(!!ms && day(ms) === '2028-01-02', `no milestone on a holiday: it waits (${ms && day(ms)})`);
}

// --- Trial and subscription ------------------------------------------------------
{
  const d = family(range('2027-03-01', 3));
  check(plan(d, at('2027-03-04'), { until: 'none' }).notes.length === 0, 'trial over, no subscription → no conversation notifications');
  const trial = plan(d, at('2027-03-04'), { until: new Date('2027-03-08T12:00:00') }).notes;
  check(trial.length > 0 && trial.every((n) => n.at.getTime() <= new Date('2027-03-08T12:00:00').getTime()), 'during a trial nothing after its end');
}

// --- Backup reminder --------------------------------------------------------------
{
  const d = family(['2027-03-06'], { days: [0, 6] }); // weekends only
  const notes = plan(d, at('2027-03-06', '20:00')).notes;
  const moved = freeDayFor(new Date('2027-03-13T18:00:00'), notes); // a Saturday with a reminder
  check(toISODate(moved) === '2027-03-15', `the backup reminder moves to the next day without a conversation note (${toISODate(moved)})`);
  const daily = plan(family(['2027-03-06']), at('2027-03-06', '20:00')).notes;
  check(toISODate(freeDayFor(new Date('2027-03-10T18:00:00'), daily)) === '2027-03-10', 'with a note every day it simply stays on its own day');
}

// --- Milestones in "Our story" ------------------------------------------------------
{
  check(momentMilestoneCounts(1600).join(',') === '10,25,50,100,250,365,500,750,1000,1500,2000', 'moment milestones: 10 … 1000, then every 500');
  const d = family(range('2024-01-01', 1100, 1));
  const reached = milestones(d, '2027-03-01').filter((m) => m.date).map((m) => m.id);
  check(['moments250', 'moments365', 'moments1000', 'years2', 'years3'].every((id) => reached.includes(id as never)), 'new milestones show up in the family overview');
  for (const l of LOCALES) {
    const t = createTranslator(l);
    const names = ['moments250', 'moments1000', 'moments1500', 'years3', 'year', 'halfYear'].map((id) => milestoneLabel(t.dynamic, id as never));
    check(names.every((x) => x && !x.startsWith('milestones.') && !x.includes('{')), `[${l}] milestone names: ${names[2]} · ${names[3]}`);
  }
}

// --- Texts: every variant in every language, warm and without guilt -----------------------
{
  const keys = [
    'noteTexts.familyDay', 'noteTexts.lookBackTitle', 'noteTexts.milestoneTitle', 'noteTexts.milestone10', 'noteTexts.milestone365',
    'noteTexts.milestone1000', 'noteTexts.halfYearTitle', 'noteTexts.halfYear', 'noteTexts.yearTitle', 'noteTexts.comeBackTitle',
    ...Array.from({ length: NOTE_VARIANTS.lookBack }, (_, i) => `noteTexts.lookBack_${i + 1}`),
    ...Array.from({ length: NOTE_VARIANTS.milestone }, (_, i) => `noteTexts.milestone_${i + 1}`),
    ...Array.from({ length: NOTE_VARIANTS.anniversaryYear }, (_, i) => `noteTexts.year_${i + 1}`),
    ...Array.from({ length: NOTE_VARIANTS.comeBack30 }, (_, i) => `noteTexts.comeBack30_${i + 1}`),
    ...Array.from({ length: NOTE_VARIANTS.comeBack90 }, (_, i) => `noteTexts.comeBack90_${i + 1}`),
  ];
  for (const l of LOCALES) {
    const t = createTranslator(l);
    const texts = keys.flatMap((k) => [1, 3].map((n) => t.dynamic(k, { count: n * 50, years: n })));
    check(texts.every((x) => x && !x.startsWith('noteTexts.') && !x.includes('{') && !x.includes('}')), `[${l}] all ${keys.length} notification texts`);
    const one = t.dynamic('noteTexts.yearTitle', { years: 1 });
    const two = t.dynamic('noteTexts.yearTitle', { years: 2 });
    check(one !== two, `[${l}] singular and plural: "${one}" / "${two}"`);
  }
  const nlEn = ['nl', 'en'].flatMap((l) => keys.map((k) => createTranslator(l as 'nl').dynamic(k, { count: 10, years: 1 }).toLowerCase()));
  check(!nlEn.some((x) => /streak|reeks|vergeten|forgot|missed|gemist|don't break|niet verbreken|abonnement|subscri|gratis|free|korting|discount|verlies|lose/.test(x)), 'no guilt, streak or commercial wording');
}

process.exit(ok ? 0 : 1);
