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

const PLURAL = /\{(\w+), plural,((?:\s*(?:=\d+|zero|one|two|few|many|other)\s*\{[^{}]*\})+)\s*\}/g;
const PLURAL_FORM = /(=\d+|zero|one|two|few|many|other)\s*\{([^{}]*)\}/g;

/**
 * Small ICU-style plural support, so every language gets correct singular and
 * plural forms: `{count, plural, one {# avond} other {# avonden}}`. `#` is the
 * number; `=0 {…}` matches an exact value.
 */
export function formatPlurals(text: string, params: TranslateParams, locale: Locale): string {
  if (!text.includes(', plural,')) return text;
  let rules: Intl.PluralRules | null = null;
  try {
    rules = new Intl.PluralRules(locale);
  } catch {
    rules = null;
  }
  return text.replace(PLURAL, (whole, name: string, body: string) => {
    const n = Number(params[name]);
    if (Number.isNaN(n)) return whole;
    const forms = new Map<string, string>();
    for (const m of body.matchAll(PLURAL_FORM)) forms.set(m[1], m[2]);
    const category = rules ? rules.select(n) : n === 1 ? 'one' : 'other';
    const form = forms.get(`=${n}`) ?? forms.get(category) ?? forms.get('other') ?? '';
    return form.replace(/#/g, String(n));
  });
}

/** Translator for a language. Missing keys fall back to English, then to the key itself. */
export function createTranslator(locale: Locale): Translate {
  const dict = dictionaries[locale] ?? dictionaries[FALLBACK_LOCALE];
  const translate = (key: string, params?: TranslateParams) => {
    const text = lookup(dict, key) ?? lookup(dictionaries[FALLBACK_LOCALE], key) ?? key;
    if (!params) return text;
    return formatPlurals(text, params, locale).replace(/\{(\w+)\}/g, (_, name: string) =>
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
