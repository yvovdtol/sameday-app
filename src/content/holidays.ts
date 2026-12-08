import type { Holiday } from '../domain/types';

/**
 * International holiday calendar.
 * - Names come from the dictionaries (`holidays.<nameKey ?? id>`).
 * - Lunar and movable feasts list concrete dates for 2025–2028. Islamic dates
 *   are approximate: they depend on the sighting of the moon.
 * - Variants (Mother's Day, Father's Day, Thanksgiving) share a name and a
 *   question but fall on different dates per country.
 *
 * To add a holiday: add it here, add its name to every dictionary and add a
 * question (catalog + texts) unless it reuses an existing one.
 */
export const HOLIDAYS: Holiday[] = [
  // ── Everywhere ──────────────────────────────────────────────────────────
  { id: 'new-year', tradition: 'secular', countries: 'all', dates: { fixed: '01-01' }, questionId: 'h-newyear', icon: 'fireworks' },

  // ── Country-specific, secular ───────────────────────────────────────────
  { id: 'kings-day', tradition: 'secular', countries: ['NL'], dates: { fixed: '04-27' }, questionId: 'h-kingsday', icon: 'crown' },
  { id: 'childrens-day-tr', tradition: 'secular', countries: ['TR'], dates: { fixed: '04-23' }, questionId: 'h-childrens-day', icon: 'balloon' },
  { id: 'keti-koti', tradition: 'secular', countries: ['NL', 'SR'], dates: { fixed: '07-01' }, questionId: 'h-keti-koti', icon: 'hearts' },
  { id: 'sint-maarten', tradition: 'secular', countries: ['NL', 'BE', 'DE', 'AT', 'CH'], dates: { fixed: '11-11' }, questionId: 'h-sint-maarten', icon: 'lantern' },
  { id: 'sinterklaas', tradition: 'secular', countries: ['NL', 'BE'], dates: { fixed: '12-05' }, questionId: 'h-sinterklaas', icon: 'mitre' },
  { id: 'dia-de-muertos', tradition: 'secular', countries: ['MX'], dates: { fixed: '11-02' }, questionId: 'h-muertos', icon: 'candle' },
  { id: 'thanksgiving', tradition: 'secular', countries: ['US'], dates: { nth: { month: 11, weekday: 4, n: 4 } }, questionId: 'h-thanksgiving', icon: 'pumpkin' },
  { id: 'thanksgiving-ca', nameKey: 'thanksgiving', tradition: 'secular', countries: ['CA'], dates: { nth: { month: 10, weekday: 1, n: 2 } }, questionId: 'h-thanksgiving', icon: 'pumpkin' },

  // Mother's Day
  {
    id: 'mothers-day', nameKey: 'mothersDay', tradition: 'secular',
    countries: ['NL', 'BE', 'DE', 'AT', 'CH', 'IT', 'GR', 'TR', 'DK', 'FI', 'US', 'CA', 'BR', 'CL', 'SR', 'ZA', 'IN', 'AU', 'NZ'],
    dates: { nth: { month: 5, weekday: 0, n: 2 } }, questionId: 'h-mothers', icon: 'bouquet',
  },
  { id: 'mothers-day-first-may', nameKey: 'mothersDay', tradition: 'secular', countries: ['ES', 'PT'], dates: { nth: { month: 5, weekday: 0, n: 1 } }, questionId: 'h-mothers', icon: 'bouquet' },
  { id: 'mothers-day-late-may', nameKey: 'mothersDay', tradition: 'secular', countries: ['FR', 'SE', 'CO'], dates: { list: ['2025-05-25', '2026-05-31', '2027-05-30', '2028-05-28'] }, questionId: 'h-mothers', icon: 'bouquet' },
  { id: 'mothers-day-uk', nameKey: 'mothersDay', tradition: 'secular', countries: ['GB', 'IE'], dates: { list: ['2025-03-30', '2026-03-15', '2027-03-07', '2028-03-26'] }, questionId: 'h-mothers', icon: 'bouquet' },
  { id: 'mothers-day-mx', nameKey: 'mothersDay', tradition: 'secular', countries: ['MX'], dates: { fixed: '05-10' }, questionId: 'h-mothers', icon: 'bouquet' },
  { id: 'mothers-day-pl', nameKey: 'mothersDay', tradition: 'secular', countries: ['PL'], dates: { fixed: '05-26' }, questionId: 'h-mothers', icon: 'bouquet' },
  { id: 'mothers-day-ar', nameKey: 'mothersDay', tradition: 'secular', countries: ['AR'], dates: { nth: { month: 10, weekday: 0, n: 3 } }, questionId: 'h-mothers', icon: 'bouquet' },
  { id: 'mothers-day-no', nameKey: 'mothersDay', tradition: 'secular', countries: ['NO'], dates: { nth: { month: 2, weekday: 0, n: 2 } }, questionId: 'h-mothers', icon: 'bouquet' },

  // Father's Day
  {
    id: 'fathers-day', nameKey: 'fathersDay', tradition: 'secular',
    countries: ['NL', 'GB', 'IE', 'FR', 'GR', 'TR', 'US', 'CA', 'MX', 'AR', 'CL', 'CO', 'SR', 'ZA', 'IN'],
    dates: { nth: { month: 6, weekday: 0, n: 3 } }, questionId: 'h-fathers', icon: 'mugHeart',
  },
  { id: 'fathers-day-second-june', nameKey: 'fathersDay', tradition: 'secular', countries: ['BE', 'AT'], dates: { nth: { month: 6, weekday: 0, n: 2 } }, questionId: 'h-fathers', icon: 'mugHeart' },
  { id: 'fathers-day-st-joseph', nameKey: 'fathersDay', tradition: 'secular', countries: ['ES', 'IT', 'PT'], dates: { fixed: '03-19' }, questionId: 'h-fathers', icon: 'mugHeart' },
  // Vatertag falls on Ascension Day.
  { id: 'fathers-day-de', nameKey: 'fathersDay', tradition: 'secular', countries: ['DE'], dates: { list: ['2025-05-29', '2026-05-14', '2027-05-06', '2028-05-25'] }, questionId: 'h-fathers', icon: 'mugHeart' },
  { id: 'fathers-day-br', nameKey: 'fathersDay', tradition: 'secular', countries: ['BR'], dates: { nth: { month: 8, weekday: 0, n: 2 } }, questionId: 'h-fathers', icon: 'mugHeart' },
  { id: 'fathers-day-sept', nameKey: 'fathersDay', tradition: 'secular', countries: ['AU', 'NZ'], dates: { nth: { month: 9, weekday: 0, n: 1 } }, questionId: 'h-fathers', icon: 'mugHeart' },
  { id: 'fathers-day-nordic', nameKey: 'fathersDay', tradition: 'secular', countries: ['SE', 'NO', 'FI'], dates: { nth: { month: 11, weekday: 0, n: 2 } }, questionId: 'h-fathers', icon: 'mugHeart' },
  { id: 'fathers-day-pl', nameKey: 'fathersDay', tradition: 'secular', countries: ['PL'], dates: { fixed: '06-23' }, questionId: 'h-fathers', icon: 'mugHeart' },
  { id: 'fathers-day-dk', nameKey: 'fathersDay', tradition: 'secular', countries: ['DK'], dates: { fixed: '06-05' }, questionId: 'h-fathers', icon: 'mugHeart' },

  // ── Christian ───────────────────────────────────────────────────────────
  {
    id: 'epiphany', tradition: 'christian',
    countries: ['NL', 'BE', 'LU', 'DE', 'AT', 'CH', 'FR', 'ES', 'PT', 'IT', 'PL', 'MX', 'AR', 'CO'],
    dates: { fixed: '01-06' }, questionId: 'h-epiphany', icon: 'crown',
  },
  { id: 'easter', tradition: 'christian', countries: 'all', dates: { list: ['2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16'] }, questionId: 'h-easter', icon: 'easterEgg' },
  { id: 'christmas', tradition: 'christian', countries: 'all', dates: { fixed: '12-25' }, questionId: 'h-christmas', icon: 'christmasTree' },

  // ── Islamic ─────────────────────────────────────────────────────────────
  { id: 'eid-al-fitr', tradition: 'islamic', countries: 'all', dates: { list: ['2025-03-30', '2026-03-20', '2027-03-10', '2028-02-27'] }, questionId: 'h-eid-fitr', icon: 'crescentStar' },
  { id: 'eid-al-adha', tradition: 'islamic', countries: 'all', dates: { list: ['2025-06-06', '2026-05-27', '2027-05-17', '2028-05-05'] }, questionId: 'h-eid-adha', icon: 'lantern' },

  // ── Jewish ──────────────────────────────────────────────────────────────
  { id: 'rosh-hashanah', tradition: 'jewish', countries: 'all', dates: { list: ['2025-09-23', '2026-09-12', '2027-10-02', '2028-09-21'] }, questionId: 'h-rosh', icon: 'honeyPot' },
  {
    id: 'hanukkah', tradition: 'jewish', countries: 'all',
    // All eight days.
    dates: { list: [...range('2025-12-15', 8), ...range('2026-12-05', 8), ...range('2027-12-25', 8), ...range('2028-12-13', 8)] },
    questionId: 'h-hanukkah', icon: 'menorah',
  },

  // ── Hindu ───────────────────────────────────────────────────────────────
  { id: 'holi', tradition: 'hindu', countries: 'all', dates: { list: ['2025-03-14', '2026-03-04', '2027-03-22', '2028-03-11'] }, questionId: 'h-holi', icon: 'colorSplash' },
  { id: 'diwali', tradition: 'hindu', countries: 'all', dates: { list: ['2025-10-20', '2026-11-08', '2027-10-29', '2028-10-17'] }, questionId: 'h-diwali', icon: 'diya' },

  // ── Lunar calendar ──────────────────────────────────────────────────────
  { id: 'lunar-new-year', tradition: 'lunar', countries: 'all', dates: { list: ['2025-01-29', '2026-02-17', '2027-02-06', '2028-01-26'] }, questionId: 'h-lunar', icon: 'paperLantern' },
  { id: 'mid-autumn', tradition: 'lunar', countries: 'all', dates: { list: ['2025-10-06', '2026-09-25', '2027-09-15', '2028-10-03'] }, questionId: 'h-midautumn', icon: 'mooncake' },
];

/** Dictionary key of a holiday's name. */
export const holidayNameKey = (h: Holiday): string => h.nameKey ?? h.id;

/** Dictionary keys of all holiday names (used by the i18n check). */
export const HOLIDAY_NAME_KEYS = [...new Set(HOLIDAYS.map(holidayNameKey))];

function range(startIso: string, days: number): string[] {
  const [y, m, d] = startIso.split('-').map(Number);
  return Array.from({ length: days }, (_, i) => {
    const dt = new Date(y, m - 1, d + i);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${dt.getFullYear()}-${mm}-${dd}`;
  });
}
