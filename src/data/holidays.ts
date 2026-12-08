import type { Holiday } from '@/domain/types';

/**
 * International holiday calendar (prototype).
 * Movable feasts list concrete dates for 2025–2027. Islamic dates are
 * approximate: they depend on the sighting of the moon and can shift a day.
 * In production this table moves to Supabase so it can be extended without
 * an app release.
 */
export const HOLIDAYS: Holiday[] = [
  {
    id: 'new-year',
    name: { nl: 'Nieuwjaar', en: "New Year's Day" },
    tradition: 'secular',
    regions: ['INT'],
    dates: { fixed: '01-01' },
    icon: 'fireworks',
  },
  {
    id: 'kings-day',
    name: { nl: 'Koningsdag', en: "King's Day" },
    tradition: 'secular',
    regions: ['NL'],
    dates: { fixed: '04-27' },
    icon: 'crown',
  },
  {
    id: 'mothers-day',
    name: { nl: 'Moederdag', en: "Mother's Day" },
    tradition: 'secular',
    regions: ['NL', 'BE', 'US', 'DE'],
    dates: ['2025-05-11', '2026-05-10', '2027-05-09'],
    icon: 'bouquet',
  },
  {
    id: 'fathers-day',
    name: { nl: 'Vaderdag', en: "Father's Day" },
    tradition: 'secular',
    regions: ['NL', 'GB', 'US'],
    dates: ['2025-06-15', '2026-06-21', '2027-06-20'],
    icon: 'mugHeart',
  },
  {
    id: 'thanksgiving',
    name: { nl: 'Thanksgiving', en: 'Thanksgiving' },
    tradition: 'secular',
    regions: ['US'],
    dates: ['2025-11-27', '2026-11-26', '2027-11-25'],
    icon: 'pumpkin',
  },
  {
    id: 'sinterklaas',
    name: { nl: 'Sinterklaasavond', en: 'Sinterklaas Eve' },
    tradition: 'secular',
    regions: ['NL', 'BE'],
    dates: { fixed: '12-05' },
    icon: 'mitre',
  },
  {
    id: 'easter',
    name: { nl: 'Pasen', en: 'Easter' },
    tradition: 'christian',
    regions: ['INT'],
    dates: ['2025-04-20', '2026-04-05', '2027-03-28'],
    icon: 'easterEgg',
  },
  {
    id: 'christmas',
    name: { nl: 'Kerstmis', en: 'Christmas' },
    tradition: 'christian',
    regions: ['INT'],
    dates: { fixed: '12-25' },
    icon: 'christmasTree',
  },
  {
    id: 'eid-al-fitr',
    name: { nl: 'Suikerfeest', en: 'Eid al-Fitr' },
    tradition: 'islamic',
    regions: ['INT'],
    dates: ['2025-03-30', '2026-03-20', '2027-03-10'],
    icon: 'crescentStar',
  },
  {
    id: 'eid-al-adha',
    name: { nl: 'Offerfeest', en: 'Eid al-Adha' },
    tradition: 'islamic',
    regions: ['INT'],
    dates: ['2025-06-06', '2026-05-27', '2027-05-17'],
    icon: 'lantern',
  },
  {
    id: 'rosh-hashanah',
    name: { nl: 'Rosj Hasjana', en: 'Rosh Hashanah' },
    tradition: 'jewish',
    regions: ['INT'],
    dates: ['2025-09-23', '2026-09-12', '2027-10-02'],
    icon: 'honeyPot',
  },
  {
    id: 'hanukkah',
    name: { nl: 'Chanoeka', en: 'Hanukkah' },
    tradition: 'jewish',
    regions: ['INT'],
    // All eight days.
    dates: [
      ...range('2025-12-15', 8),
      ...range('2026-12-05', 8),
      ...range('2027-12-25', 8),
    ],
    icon: 'menorah',
  },
  {
    id: 'holi',
    name: { nl: 'Holi', en: 'Holi' },
    tradition: 'hindu',
    regions: ['INT'],
    dates: ['2025-03-14', '2026-03-04', '2027-03-22'],
    icon: 'colorSplash',
  },
  {
    id: 'diwali',
    name: { nl: 'Divali', en: 'Diwali' },
    tradition: 'hindu',
    regions: ['INT'],
    dates: ['2025-10-20', '2026-11-08', '2027-10-29'],
    icon: 'diya',
  },
  {
    id: 'lunar-new-year',
    name: { nl: 'Chinees Nieuwjaar', en: 'Lunar New Year' },
    tradition: 'lunar',
    regions: ['INT'],
    dates: ['2025-01-29', '2026-02-17', '2027-02-06'],
    icon: 'paperLantern',
  },
  {
    id: 'mid-autumn',
    name: { nl: 'Medio-herfstfeest', en: 'Mid-Autumn Festival' },
    tradition: 'lunar',
    regions: ['INT'],
    dates: ['2025-10-06', '2026-09-25', '2027-09-15'],
    icon: 'mooncake',
  },
];

function range(startIso: string, days: number): string[] {
  const [y, m, d] = startIso.split('-').map(Number);
  return Array.from({ length: days }, (_, i) => {
    const dt = new Date(y, m - 1, d + i);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${dt.getFullYear()}-${mm}-${dd}`;
  });
}
