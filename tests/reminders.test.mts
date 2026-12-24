import { reminderMoments, reminderTextNumber, REMINDER_TEXT_COUNT } from '@/utils/time';
import { createTranslator } from '@/i18n';

let ok = true;
const check = (c: boolean, m: string) => { if (!c) ok = false; console.log(c ? 'ok  ' : 'FAIL', m); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const all = [0, 1, 2, 3, 4, 5, 6];

// Thursday 17 December 2026, 10:00
const morning = new Date(2026, 11, 17, 10, 0);
const m1 = reminderMoments(morning, all, '18:00', false);
check(m1.length === 14 && iso(m1[0]) === '2026-12-17 18:00', `today at 18:00 first (${iso(m1[0])}), 14 planned`);
check(new Set(m1.map((d) => d.toDateString())).size === m1.length, 'at most one reminder a day');
const answered = reminderMoments(morning, all, '18:00', true);
check(iso(answered[0]) === '2026-12-18 18:00', 'no reminder today once the question has been started');
const evening = reminderMoments(new Date(2026, 11, 17, 19, 0), all, '18:00', false);
check(iso(evening[0]) === '2026-12-18 18:00', 'time passed → tomorrow');
const weekends = reminderMoments(morning, [0, 6], '18:30', false);
check(weekends.every((d) => d.getDay() === 0 || d.getDay() === 6) && iso(weekends[0]) === '2026-12-19 18:30', 'only on question days, at the chosen time');
check(reminderMoments(morning, [], '18:00', false).length === 0, 'no question days → no reminders');
// Daylight saving: 29 March 2026 the clock moves forward in Europe; the reminder stays at 18:00 local time.
const dst = reminderMoments(new Date(2026, 2, 27, 9, 0), all, '18:00', false, 5);
check(dst.every((d) => d.getHours() === 18 && d.getMinutes() === 0), 'stays at 18:00 across daylight saving');

// Texts: a different one every day, 32 in every language, no names or placeholders.
const nums = m1.map(reminderTextNumber);
check(nums.every((n, i) => i === 0 || n !== nums[i - 1]), 'consecutive days get different texts');
check(nums.every((n) => n >= 1 && n <= REMINDER_TEXT_COUNT), 'text numbers in range');
const days = Array.from({ length: 64 }, (_, i) => reminderTextNumber(new Date(2027, 0, 1 + i)));
check(new Set(days).size === REMINDER_TEXT_COUNT, `all ${REMINDER_TEXT_COUNT} texts are used`);
for (const l of ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'] as const) {
  const t = createTranslator(l);
  const texts = Array.from({ length: REMINDER_TEXT_COUNT }, (_, i) => t.dynamic(`reminderTexts.r${i + 1}`));
  const okTexts = texts.every((x) => x && !x.startsWith('reminderTexts') && !x.includes('{')) && new Set(texts).size === REMINDER_TEXT_COUNT;
  check(okTexts, `[${l}] ${REMINDER_TEXT_COUNT} different reminder texts`);
}
// No guilt or streak wording in the Dutch and English texts.
const nlEn = ['nl', 'en'].flatMap((l) => Array.from({ length: REMINDER_TEXT_COUNT }, (_, i) => createTranslator(l as 'nl').dynamic(`reminderTexts.r${i + 1}`).toLowerCase()));
check(!nlEn.some((x) => /streak|reeks|vergeten|forgot|missed|gemist|don't break|niet verbreken/.test(x)), 'no guilt or streak wording');

process.exit(ok ? 0 : 1);
