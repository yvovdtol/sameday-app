import type { Locale } from '../domain/types';

/**
 * Supported languages. To add one:
 * 1. add its code to `Locale` in src/domain/types.ts and an entry below;
 * 2. add src/i18n/dictionaries/<code>.ts (TypeScript lists missing keys);
 * 3. add src/content/questions/text/<code>.ts and register it in
 *    src/content/questions/index.ts (`npm run check:i18n` lists gaps).
 * Anything still missing falls back to English.
 */
export interface LocaleInfo {
  code: Locale;
  /** Name in the language itself, shown in the language picker. */
  nativeName: string;
  /** BCP 47 tag used with Intl when no country is chosen. */
  defaultTag: string;
}

export const LOCALES: LocaleInfo[] = [
  { code: 'nl', nativeName: 'Nederlands', defaultTag: 'nl-NL' },
  { code: 'en', nativeName: 'English', defaultTag: 'en-GB' },
  { code: 'de', nativeName: 'Deutsch', defaultTag: 'de-DE' },
  { code: 'fr', nativeName: 'Français', defaultTag: 'fr-FR' },
  { code: 'es', nativeName: 'Español', defaultTag: 'es-ES' },
  { code: 'it', nativeName: 'Italiano', defaultTag: 'it-IT' },
  { code: 'pt', nativeName: 'Português', defaultTag: 'pt-PT' },
  { code: 'tr', nativeName: 'Türkçe', defaultTag: 'tr-TR' },
];

export const SUPPORTED_LOCALES: Locale[] = LOCALES.map((l) => l.code);
export const FALLBACK_LOCALE: Locale = 'en';

export const isSupportedLocale = (code: string | null | undefined): code is Locale =>
  !!code && (SUPPORTED_LOCALES as string[]).includes(code);

export const localeInfo = (code: Locale): LocaleInfo => LOCALES.find((l) => l.code === code) ?? LOCALES[1];
