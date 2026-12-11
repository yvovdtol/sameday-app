import type { QuestionWording } from '../../../domain/types';

/** Wording of every catalog question in one language, keyed by question id. */
export type QuestionTexts = Record<string, QuestionWording>;
