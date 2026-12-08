import { getLocales } from 'expo-localization';
import type { Locale } from '@/domain/types';
import { en } from './en';
import { nl, type Dictionary } from './nl';

export const dictionaries: Record<Locale, Dictionary> = { nl, en };
export const SUPPORTED_LOCALES: Locale[] = ['nl', 'en'];

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`;
}[keyof T & string];

export type TranslationKey = Paths<Dictionary>;
export type TranslateParams = Record<string, string | number>;
export type Translate = (key: TranslationKey, params?: TranslateParams) => string;

export function createTranslator(locale: Locale): Translate {
  const dict = dictionaries[locale] ?? nl;
  return (key, params) => {
    const value = key
      .split('.')
      .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dict);
    const text = typeof value === 'string' ? value : key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (_, name: string) =>
      params[name] !== undefined ? String(params[name]) : `{${name}}`,
    );
  };
}

/** Device language if supported, otherwise Dutch. */
export function deviceLocale(): Locale {
  try {
    const code = getLocales()[0]?.languageCode;
    return code === 'en' ? 'en' : 'nl';
  } catch {
    return 'nl';
  }
}
