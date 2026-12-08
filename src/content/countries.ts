import type { CountryCode, Locale, Tradition } from '../domain/types';

/**
 * Countries SameDay knows about. The country is chosen separately from the
 * language: it decides which holidays appear and how dates are written.
 * Country names live in the dictionaries (`countries.<code>`).
 *
 * To add a country: add a line here, add its name to every dictionary and,
 * if it has its own holidays, add them to src/content/holidays.ts.
 */
export interface CountryInfo {
  code: CountryCode;
  /** Language suggested when this country is detected on first start. */
  locale: Locale;
  /** Traditions switched on by default for families in this country. */
  traditions: Tradition[];
}

const W: Tradition[] = ['secular', 'christian'];

export const COUNTRIES: CountryInfo[] = [
  { code: 'NL', locale: 'nl', traditions: W },
  { code: 'BE', locale: 'nl', traditions: W },
  { code: 'LU', locale: 'fr', traditions: W },
  { code: 'DE', locale: 'de', traditions: W },
  { code: 'AT', locale: 'de', traditions: W },
  { code: 'CH', locale: 'de', traditions: W },
  { code: 'FR', locale: 'fr', traditions: W },
  { code: 'GB', locale: 'en', traditions: W },
  { code: 'IE', locale: 'en', traditions: W },
  { code: 'ES', locale: 'es', traditions: W },
  { code: 'PT', locale: 'pt', traditions: W },
  { code: 'IT', locale: 'it', traditions: W },
  { code: 'GR', locale: 'en', traditions: W },
  { code: 'TR', locale: 'tr', traditions: ['secular', 'islamic'] },
  { code: 'PL', locale: 'en', traditions: W },
  { code: 'DK', locale: 'en', traditions: W },
  { code: 'SE', locale: 'en', traditions: W },
  { code: 'NO', locale: 'en', traditions: W },
  { code: 'FI', locale: 'en', traditions: W },
  { code: 'US', locale: 'en', traditions: W },
  { code: 'CA', locale: 'en', traditions: W },
  { code: 'MX', locale: 'es', traditions: W },
  { code: 'BR', locale: 'pt', traditions: W },
  { code: 'AR', locale: 'es', traditions: W },
  { code: 'CL', locale: 'es', traditions: W },
  { code: 'CO', locale: 'es', traditions: W },
  { code: 'SR', locale: 'nl', traditions: ['secular', 'christian', 'hindu', 'islamic'] },
  { code: 'MA', locale: 'fr', traditions: ['secular', 'islamic'] },
  { code: 'ZA', locale: 'en', traditions: W },
  { code: 'IN', locale: 'en', traditions: ['secular', 'hindu'] },
  { code: 'AU', locale: 'en', traditions: W },
  { code: 'NZ', locale: 'en', traditions: W },
];

/** "No specific country": only holidays celebrated everywhere. */
export const INTERNATIONAL: CountryInfo = { code: 'INT', locale: 'en', traditions: ['secular'] };

export const COUNTRY_CODES: CountryCode[] = [...COUNTRIES.map((c) => c.code), INTERNATIONAL.code];

export function countryInfo(code: CountryCode): CountryInfo {
  return COUNTRIES.find((c) => c.code === code) ?? INTERNATIONAL;
}

export const isKnownCountry = (code: string | null | undefined): code is CountryCode =>
  !!code && COUNTRY_CODES.includes(code);
