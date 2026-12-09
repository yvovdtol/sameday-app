import type { Question } from '../../domain/types';

/**
 * The language-independent question catalog.
 *
 * - `id` is permanent: saved evenings refer to it. Never rename or reuse an id;
 *   retire a question by removing it from this list (old memories keep
 *   showing it through the text files, which keep the wording).
 * - Wording per language lives in ./text/<locale>.ts, keyed by the same id.
 * - minAge: youngest age for which the question works at the table. A question
 *   with a young-child wording (`y`) can be asked from that age.
 *
 * To add a question: add it here and add its wording to every text file
 * (`npm run check:i18n` lists what is missing).
 */
export const QUESTION_CATALOG: Question[] = [
  // Gratitude
  { id: 'q-grateful-person', category: 'gratitude', minAge: 4, followUps: [3, 6, 10] },
  { id: 'q-small-thing', category: 'gratitude', minAge: 4, followUps: [3, 6] },
  { id: 'q-thank-someone', category: 'gratitude', minAge: 6 },
  { id: 'q-grateful-body', category: 'gratitude', minAge: 3 },
  { id: 'q-grateful-home', category: 'gratitude', minAge: 5 },

  // Feelings
  { id: 'q-brave', category: 'feelings', minAge: 4, followUps: [3, 5, 9] },
  { id: 'q-weather', category: 'feelings', minAge: 3, followUps: [3, 7] },
  { id: 'q-worry', category: 'feelings', minAge: 10 },
  { id: 'q-comfort', category: 'feelings', minAge: 4, followUps: [3, 7] },
  { id: 'q-happy-place', category: 'feelings', minAge: 3 },

  // Dreams
  { id: 'q-superpower', category: 'dreams', minAge: 3, followUps: [3, 5, 9] },
  { id: 'q-grow-up', category: 'dreams', minAge: 4, followUps: [4, 7, 12] },
  { id: 'q-perfect-day', category: 'dreams', minAge: 5, followUps: [4, 8] },
  { id: 'q-dream-trip', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dream-house', category: 'dreams', minAge: 4 },

  // Family
  { id: 'q-family-trait', category: 'family', minAge: 5, followUps: [5, 9] },
  { id: 'q-learn-from', category: 'family', minAge: 7 },
  { id: 'q-favorite-together', category: 'family', minAge: 3, followUps: [3, 6] },
  { id: 'q-family-recipe', category: 'family', minAge: 4 },
  { id: 'q-family-strength', category: 'family', minAge: 8 },

  // Imagination
  { id: 'q-animal', category: 'imagination', minAge: 3, followUps: [3, 5, 8] },
  { id: 'q-invent', category: 'imagination', minAge: 5 },
  { id: 'q-time-travel', category: 'imagination', minAge: 7, followUps: [7, 9] },
  { id: 'q-invisible', category: 'imagination', minAge: 4 },
  { id: 'q-talk-animals', category: 'imagination', minAge: 3 },

  // Values
  { id: 'q-kindness', category: 'values', minAge: 4, followUps: [3, 6] },
  { id: 'q-friend', category: 'values', minAge: 5, followUps: [4, 8] },
  { id: 'q-change-world', category: 'values', minAge: 9 },
  { id: 'q-proud', category: 'values', minAge: 4, followUps: [3, 7] },
  { id: 'q-fair', category: 'values', minAge: 6 },

  // Memories
  { id: 'q-earliest', category: 'memories', minAge: 6 },
  { id: 'q-best-year', category: 'memories', minAge: 7 },
  { id: 'q-funny', category: 'memories', minAge: 4, followUps: [3, 6] },
  { id: 'q-favorite-toy', category: 'memories', minAge: 4 },
  { id: 'q-holiday-memory', category: 'memories', minAge: 5 },

  // Future
  { id: 'q-next-year', category: 'future', minAge: 6, followUps: [6, 8] },
  { id: 'q-learn-skill', category: 'future', minAge: 5 },
  { id: 'q-letter-future', category: 'future', minAge: 10 },
  { id: 'q-tomorrow', category: 'future', minAge: 3 },
  { id: 'q-future-world', category: 'future', minAge: 8 },

  // Holidays (asked around the holiday that refers to them)
  { id: 'h-newyear', category: 'holidays', minAge: 4, holiday: true },
  { id: 'h-epiphany', category: 'holidays', minAge: 4, holiday: true },
  { id: 'h-kingsday', category: 'holidays', minAge: 4, holiday: true },
  { id: 'h-childrens-day', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-keti-koti', category: 'holidays', minAge: 6, holiday: true },
  { id: 'h-sint-maarten', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-sinterklaas', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-muertos', category: 'holidays', minAge: 4, holiday: true },
  { id: 'h-mothers', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-fathers', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-thanksgiving', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-easter', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-christmas', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-eid-fitr', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-eid-adha', category: 'holidays', minAge: 4, holiday: true },
  { id: 'h-rosh', category: 'holidays', minAge: 5, holiday: true },
  { id: 'h-hanukkah', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-holi', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-diwali', category: 'holidays', minAge: 3, holiday: true },
  { id: 'h-lunar', category: 'holidays', minAge: 4, holiday: true },
  { id: 'h-midautumn', category: 'holidays', minAge: 4, holiday: true },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTION_CATALOG.map((q) => [q.id, q]),
);
