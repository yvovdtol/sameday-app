import type { Locale, Question, QuestionWording } from '../../domain/types';
import { QUESTION_CATALOG, QUESTIONS_BY_ID } from './catalog';
import { de } from './text/de';
import { en } from './text/en';
import { es } from './text/es';
import { fr } from './text/fr';
import { it } from './text/it';
import { nl } from './text/nl';
import { pt } from './text/pt';
import { tr } from './text/tr';
import type { QuestionTexts } from './text/types';

export { QUESTION_CATALOG, QUESTIONS_BY_ID };

/** Question wording per language. A new language adds one line here. */
export const QUESTION_TEXTS: Record<Locale, QuestionTexts> = { nl, en, de, fr, es, it, pt, tr };

/**
 * Wording of a question in a language, falling back to English (and to the
 * id itself, so an unknown question in old data never crashes the app).
 */
export function questionWording(question: Question | string, locale: Locale): QuestionWording {
  const id = typeof question === 'string' ? question : question.id;
  return QUESTION_TEXTS[locale]?.[id] ?? en[id] ?? { t: id };
}
