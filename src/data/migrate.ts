import { isKnownCountry } from '@/content/countries';
import { CATEGORIES, TRADITIONS } from '@/domain/options';
import type { AppData, AvatarTone, Entry, FamilyMember, Settings } from '@/domain/types';
import { isSupportedLocale } from '@/i18n/locales';
import { DEFAULT_SETTINGS } from './demoFamily';

const TONES: AvatarTone[] = ['terracotta', 'ochre', 'sage', 'sky', 'rose', 'plum'];

type LegacySettings = Partial<Settings> & { region?: string };

/**
 * Bring stored data up to date with the current model. Safe to run on every
 * load (idempotent) and never drops answers:
 * - v1 `settings.region` (NL/BE/GB/US/DE/INT) becomes `settings.country`
 * - unknown languages, countries, categories or traditions fall back to defaults
 * - members keep their avatar; v1 avatar kinds are valid pictogram names
 * - entries keep their text exactly as written; `locale` stays unknown for old ones
 */
export function migrateData(raw: AppData): { data: AppData; changed: boolean } {
  const before = JSON.stringify(raw);
  const s = (raw.settings ?? {}) as LegacySettings;
  const { region, ...rest } = s;

  const country = isKnownCountry(rest.country) ? rest.country : isKnownCountry(region) ? region : DEFAULT_SETTINGS.country;
  const categories = (rest.categories ?? DEFAULT_SETTINGS.categories).filter((c) => CATEGORIES.includes(c));
  const traditions = (rest.traditions ?? DEFAULT_SETTINGS.traditions).filter((x) => TRADITIONS.includes(x));

  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...rest,
    locale: isSupportedLocale(rest.locale) ? rest.locale : 'en',
    country,
    categories: categories.some((c) => c !== 'holidays') ? categories : DEFAULT_SETTINGS.categories,
    traditions,
  };

  const members = (raw.family?.members ?? []).map(
    (m): FamilyMember => ({
      ...m,
      avatar: typeof m.avatar === 'string' && m.avatar ? m.avatar : 'initial',
      ...(m.avatarTone && TONES.includes(m.avatarTone) ? { avatarTone: m.avatarTone } : { avatarTone: undefined }),
    }),
  );
  for (const m of members) if (m.avatarTone === undefined) delete m.avatarTone;

  const entries: Entry[] = (raw.entries ?? []).map((e) => ({
    ...e,
    ...(e.locale && !isSupportedLocale(e.locale) ? { locale: undefined } : null),
    answers: e.answers ?? [],
    speakingOrder: e.speakingOrder ?? [],
  }));

  const data: AppData = {
    onboarded: !!raw.onboarded,
    family: raw.family ? { ...raw.family, members } : null,
    settings,
    entries,
  };
  return { data, changed: JSON.stringify(data) !== before };
}
