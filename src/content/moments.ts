import type { Holiday } from '../domain/types';

/**
 * Moments of the year: the start of each season and a quarterly look-back.
 * They follow the 'moments' category, not the holiday traditions, and are
 * asked on the day itself only (no eve). Each moment has a few questions that
 * take turns year by year, so the same moment feels new for a while and then
 * comes back for a look at how the answers changed.
 * - Seasons follow the hemisphere: the southern countries get the opposite
 *   season. Countries near the equator, and "international", get no seasons.
 * - Dates are the usual astronomical starts, rounded to one date per year.
 * - The year's last quarter is left out: New Year's Eve already has its own question.
 * School years differ per region, so families add those days themselves (see
 * SPECIAL_QUESTIONS in the question engine).
 *
 * To add a moment: add it here, add its name to every dictionary
 * (`holidays.<nameKey ?? id>`) and add its questions (catalog + texts).
 */
const NORTH = ['NL', 'BE', 'LU', 'DE', 'AT', 'CH', 'FR', 'GB', 'IE', 'ES', 'PT', 'IT', 'GR', 'TR', 'PL', 'DK', 'SE', 'NO', 'FI', 'US', 'CA', 'MX', 'MA'];
const SOUTH = ['AR', 'CL', 'ZA', 'AU', 'NZ', 'BR'];

const SPRING = ['m-spring-1', 'm-spring-2', 'm-spring-3', 'm-spring-4'];
const SUMMER = ['m-summer-1', 'm-summer-2', 'm-summer-3', 'm-summer-4'];
const AUTUMN = ['m-autumn-1', 'm-autumn-2', 'm-autumn-3', 'm-autumn-4'];
const WINTER = ['m-winter-1', 'm-winter-2', 'm-winter-3', 'm-winter-4'];
const QUARTER = ['m-quarter-1', 'm-quarter-2', 'm-quarter-3', 'm-quarter-4', 'm-quarter-5', 'm-quarter-6'];

const season = (id: string, nameKey: string, countries: string[], fixed: string, questionIds: string[], icon: string): Holiday => ({
  id, nameKey, tradition: 'secular', countries, dates: { fixed }, questionId: questionIds[0], questionIds, icon, moment: true,
});

export const MOMENTS: Holiday[] = [
  season('spring-north', 'spring', NORTH, '03-20', SPRING, 'tulip'),
  season('summer-north', 'summer', NORTH, '06-21', SUMMER, 'sun'),
  season('autumn-north', 'autumn', NORTH, '09-22', AUTUMN, 'leaf'),
  season('winter-north', 'winter', NORTH, '12-21', WINTER, 'snowflake'),
  season('spring-south', 'spring', SOUTH, '09-22', SPRING, 'tulip'),
  season('summer-south', 'summer', SOUTH, '12-21', SUMMER, 'sun'),
  season('autumn-south', 'autumn', SOUTH, '03-20', AUTUMN, 'leaf'),
  season('winter-south', 'winter', SOUTH, '06-21', WINTER, 'snowflake'),
  // Quarterly look-back at the end of March, June and September, everywhere.
  { id: 'quarter-1', nameKey: 'quarter', tradition: 'secular', countries: 'all', dates: { fixed: '03-31' }, questionId: QUARTER[0], questionIds: QUARTER, icon: 'hourglass', moment: true },
  { id: 'quarter-2', nameKey: 'quarter', tradition: 'secular', countries: 'all', dates: { fixed: '06-30' }, questionId: QUARTER[0], questionIds: QUARTER, icon: 'hourglass', moment: true },
  { id: 'quarter-3', nameKey: 'quarter', tradition: 'secular', countries: 'all', dates: { fixed: '09-30' }, questionId: QUARTER[0], questionIds: QUARTER, icon: 'hourglass', moment: true },
];

/** Dictionary keys of all moment names (used by the i18n check). */
export const MOMENT_NAME_KEYS = [...new Set(MOMENTS.map((m) => m.nameKey ?? m.id))];

/**
 * The question for a moment in a given year: its questions take turns, and
 * the quarterly look-backs also rotate within the year.
 */
export function momentQuestionId(moment: Holiday, year: number): string {
  const ids = moment.questionIds ?? [moment.questionId];
  const quarter = moment.id.startsWith('quarter-') ? Number(moment.id.slice(-1)) - 1 : 0;
  return ids[(year * 3 + quarter) % ids.length];
}
