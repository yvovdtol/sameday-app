import { getLocales } from 'expo-localization';
import { isKnownCountry } from '@/content/countries';
import type { CountryCode, Locale } from '@/domain/types';
import { de } from './dictionaries/de';
import { en } from './dictionaries/en';
import { es } from './dictionaries/es';
import { fr } from './dictionaries/fr';
import { it } from './dictionaries/it';
import { nl, type Dictionary } from './dictionaries/nl';
import { pt } from './dictionaries/pt';
import { tr } from './dictionaries/tr';
import { FALLBACK_LOCALE, isSupportedLocale } from './locales';

export { LOCALES, SUPPORTED_LOCALES, isSupportedLocale, localeInfo } from './locales';
export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = { nl, en, de, fr, es, it, pt, tr };

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`;
}[keyof T & string];

export type TranslationKey = Paths<Dictionary>;
export type TranslateParams = Record<string, string | number>;
export interface Translate {
  (key: TranslationKey, params?: TranslateParams): string;
  /** For keys built from data (holiday ids, country codes, avatar names). */
  dynamic(key: string, params?: TranslateParams): string;
  locale: Locale;
}

function lookup(dict: Dictionary, key: string): string | undefined {
  const value = key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dict);
  return typeof value === 'string' ? value : undefined;
}

/** Translator for a language. Missing keys fall back to English, then to the key itself. */
export function createTranslator(locale: Locale): Translate {
  const dict = dictionaries[locale] ?? dictionaries[FALLBACK_LOCALE];
  const translate = (key: string, params?: TranslateParams) => {
    const text = lookup(dict, key) ?? lookup(dictionaries[FALLBACK_LOCALE], key) ?? key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (_, name: string) =>
      params[name] !== undefined ? String(params[name]) : `{${name}}`,
    );
  };
  const t = translate as Translate;
  t.dynamic = translate;
  t.locale = locale;
  return t;
}

/** The device's language if SameDay supports it, otherwise English. */
export function deviceLocale(): Locale {
  try {
    for (const l of getLocales()) {
      if (isSupportedLocale(l.languageCode)) return l.languageCode;
    }
  } catch {
    // Not available (tests, very old devices): use the fallback.
  }
  return FALLBACK_LOCALE;
}

/** The device's region if SameDay knows it, otherwise 'INT'. */
export function deviceCountry(): CountryCode {
  try {
    for (const l of getLocales()) {
      if (isKnownCountry(l.regionCode)) return l.regionCode;
    }
  } catch {
    // ignore
  }
  return 'INT';
}
