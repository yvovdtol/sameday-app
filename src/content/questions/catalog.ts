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
  { id: 'q-thank-someone', category: 'gratitude', minAge: 6, followUps: [6, 8] },
  { id: 'q-grateful-body', category: 'gratitude', minAge: 3, followUps: [3, 7] },
  { id: 'q-grateful-home', category: 'gratitude', minAge: 5, followUps: [4, 7] },

  // Feelings
  { id: 'q-brave', category: 'feelings', minAge: 4, followUps: [3, 5, 9] },
  { id: 'q-weather', category: 'feelings', minAge: 3, followUps: [3, 7] },
  { id: 'q-worry', category: 'feelings', minAge: 10, followUps: [10, 12] },
  { id: 'q-comfort', category: 'feelings', minAge: 4, followUps: [3, 7] },
  { id: 'q-happy-place', category: 'feelings', minAge: 3, followUps: [3, 6] },

  // Dreams
  { id: 'q-superpower', category: 'dreams', minAge: 3, followUps: [3, 5, 9] },
  { id: 'q-grow-up', category: 'dreams', minAge: 4, followUps: [4, 5, 7] },
  { id: 'q-perfect-day', category: 'dreams', minAge: 5, followUps: [4, 8] },
  { id: 'q-dream-trip', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dream-house', category: 'dreams', minAge: 4, followUps: [4, 7] },

  // Family
  { id: 'q-family-trait', category: 'family', minAge: 5, followUps: [5, 9] },
  { id: 'q-learn-from', category: 'family', minAge: 7, followUps: [7, 9] },
  { id: 'q-favorite-together', category: 'family', minAge: 3, followUps: [3, 6] },
  { id: 'q-family-recipe', category: 'family', minAge: 4, followUps: [4, 6] },
  { id: 'q-family-strength', category: 'family', minAge: 8, followUps: [8, 10] },

  // Imagination
  { id: 'q-animal', category: 'imagination', minAge: 3, followUps: [3, 5, 8] },
  { id: 'q-invent', category: 'imagination', minAge: 5, followUps: [5, 8] },
  { id: 'q-time-travel', category: 'imagination', minAge: 7, followUps: [7, 9] },
  { id: 'q-invisible', category: 'imagination', minAge: 4, followUps: [4, 8] },
  { id: 'q-talk-animals', category: 'imagination', minAge: 3, followUps: [3, 6] },

  // Values
  { id: 'q-kindness', category: 'values', minAge: 4, followUps: [3, 6] },
  { id: 'q-friend', category: 'values', minAge: 5, followUps: [4, 8] },
  { id: 'q-change-world', category: 'values', minAge: 9, followUps: [6, 9] },
  { id: 'q-proud', category: 'values', minAge: 4, followUps: [3, 7] },
  { id: 'q-fair', category: 'values', minAge: 6, followUps: [6, 9] },

  // Memories
  { id: 'q-earliest', category: 'memories', minAge: 6, followUps: [6, 8] },
  { id: 'q-best-year', category: 'memories', minAge: 7, followUps: [7, 9] },
  { id: 'q-funny', category: 'memories', minAge: 4, followUps: [3, 6] },
  { id: 'q-favorite-toy', category: 'memories', minAge: 4, followUps: [3, 7] },
  { id: 'q-holiday-memory', category: 'memories', minAge: 5, followUps: [5, 7] },

  // Future
  { id: 'q-next-year', category: 'future', minAge: 6, followUps: [6, 8] },
  { id: 'q-learn-skill', category: 'future', minAge: 5, followUps: [5, 8] },
  { id: 'q-letter-future', category: 'future', minAge: 10, followUps: [10, 12] },
  { id: 'q-tomorrow', category: 'future', minAge: 3, followUps: [3, 6] },
  { id: 'q-future-world', category: 'future', minAge: 8, followUps: [8, 10] },

  // Humor
  { id: 'q-craziest-family', category: 'humor', minAge: 3, followUps: [3, 6] },
  { id: 'q-silly-name', category: 'humor', minAge: 3, followUps: [3, 6] },
  { id: 'q-funny-talent', category: 'humor', minAge: 3, followUps: [3, 7] },
  { id: 'q-animal-sound', category: 'humor', minAge: 3, followUps: [3, 5] },
  { id: 'q-funniest-word', category: 'humor', minAge: 4, followUps: [4, 7] },
  { id: 'q-joke', category: 'humor', minAge: 4, followUps: [4, 8] },

  // Dilemmas
  { id: 'q-fly-invisible', category: 'dilemmas', minAge: 3, followUps: [3, 7] },
  { id: 'q-water-space', category: 'dilemmas', minAge: 4, followUps: [4, 7] },
  { id: 'q-past-future', category: 'dilemmas', minAge: 7, followUps: [7, 10] },
  { id: 'q-sweet-salty', category: 'dilemmas', minAge: 3, followUps: [3, 6] },
  { id: 'q-small-giant', category: 'dilemmas', minAge: 3, followUps: [3, 6] },
  { id: 'q-animals-languages', category: 'dilemmas', minAge: 5, followUps: [5, 8] },

  // Favorites
  { id: 'q-fav-song', category: 'favorites', minAge: 3, followUps: [3, 6] },
  { id: 'q-eat-every-day', category: 'favorites', minAge: 3, followUps: [3, 7] },
  { id: 'q-fav-game', category: 'favorites', minAge: 3, followUps: [3, 6] },
  { id: 'q-fav-spot-home', category: 'favorites', minAge: 3, followUps: [3, 7] },
  { id: 'q-fav-story', category: 'favorites', minAge: 3, followUps: [4, 8] },
  { id: 'q-fav-hobby', category: 'favorites', minAge: 6, followUps: [3, 8] },

  // Getting to know each other
  { id: 'q-good-at-other', category: 'knowing', minAge: 3, followUps: [3, 7] },
  { id: 'q-special-family', category: 'knowing', minAge: 5, followUps: [4, 8] },
  { id: 'q-dont-know-me', category: 'knowing', minAge: 6, followUps: [5, 8] },
  { id: 'q-same-as', category: 'knowing', minAge: 3, followUps: [3, 7] },
  { id: 'q-say-to-someone', category: 'knowing', minAge: 5, followUps: [4, 8] },
  { id: 'q-little-you', category: 'knowing', minAge: 6, followUps: [5, 8] },

  // The world
  { id: 'q-one-rule', category: 'world', minAge: 6, followUps: [4, 8] },
  { id: 'q-visit-country', category: 'world', minAge: 3, followUps: [3, 7] },
  { id: 'q-nature-wonder', category: 'world', minAge: 3, followUps: [3, 6] },
  { id: 'q-help-world', category: 'world', minAge: 5, followUps: [4, 8] },
  { id: 'q-other-child', category: 'world', minAge: 6, followUps: [5, 8] },

  // Statements
  { id: 'q-st-bedtime', category: 'statements', minAge: 5, followUps: [4, 8] },
  { id: 'q-st-kindness', category: 'statements', minAge: 5, followUps: [4, 8] },
  { id: 'q-st-homework', category: 'statements', minAge: 7, followUps: [6, 9] },
  { id: 'q-st-pets', category: 'statements', minAge: 3, followUps: [3, 7] },
  { id: 'q-st-screens', category: 'statements', minAge: 8, followUps: [6, 9] },
  { id: 'q-st-dessert', category: 'statements', minAge: 3, followUps: [3, 6] },

  { id: 'q-gr-teacher', category: 'gratitude', minAge: 5, followUps: [5, 8] },
  { id: 'q-gr-helped-today', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-happy-food', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-season', category: 'gratitude', minAge: 4, followUps: [4, 7] },
  { id: 'q-gr-good-mistake', category: 'gratitude', minAge: 9, followUps: [9, 12] },
  { id: 'q-gr-friend', category: 'gratitude', minAge: 4, followUps: [4, 7] },
  { id: 'q-gr-would-miss', category: 'gratitude', minAge: 4, followUps: [4, 8] },
  { id: 'q-gr-outside', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-sound', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-unnoticed', category: 'gratitude', minAge: 6, followUps: [6, 9] },
  { id: 'q-gr-learned-week', category: 'gratitude', minAge: 5, followUps: [5, 8] },
  { id: 'q-gr-smell', category: 'gratitude', minAge: 3, followUps: [3, 7] },
  { id: 'q-gr-hard-but-glad', category: 'gratitude', minAge: 6, followUps: [6, 9] },
  { id: 'q-gr-neighborhood', category: 'gratitude', minAge: 5, followUps: [5, 8] },
  { id: 'q-gr-ordinary-day', category: 'gratitude', minAge: 5, followUps: [5, 8] },
  { id: 'q-gr-surprise', category: 'gratitude', minAge: 4, followUps: [4, 7] },
  { id: 'q-gr-at-table', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-grown', category: 'gratitude', minAge: 4, followUps: [4, 7] },
  { id: 'q-gr-favorite-place', category: 'gratitude', minAge: 4, followUps: [4, 7] },
  { id: 'q-gr-weather', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-gift-not-thing', category: 'gratitude', minAge: 7, followUps: [7, 10] },
  { id: 'q-gr-advice', category: 'gratitude', minAge: 9, followUps: [9, 12] },
  { id: 'q-gr-laugh-with', category: 'gratitude', minAge: 3, followUps: [3, 6] },
  { id: 'q-gr-good-morning', category: 'gratitude', minAge: 4, followUps: [4, 7] },
  { id: 'q-gr-helped-me', category: 'gratitude', minAge: 9, followUps: [9, 12] },
  { id: 'q-gr-habit', category: 'gratitude', minAge: 5, followUps: [5, 8] },
  { id: 'q-gr-kind-stranger', category: 'gratitude', minAge: 6, followUps: [6, 9] },
  { id: 'q-gr-easier', category: 'gratitude', minAge: 5, followUps: [5, 8] },
  { id: 'q-gr-three-things', category: 'gratitude', minAge: 3, followUps: [3, 7] },

  { id: 'q-fe-calm-down', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-butterflies', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-colour', category: 'feelings', minAge: 3, followUps: [3, 6] },
  { id: 'q-fe-misunderstood', category: 'feelings', minAge: 8, followUps: [8, 11] },
  { id: 'q-fe-unwind', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-used-to-fear', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-left-out', category: 'feelings', minAge: 7, followUps: [7, 10] },
  { id: 'q-fe-looking-forward', category: 'feelings', minAge: 3, followUps: [3, 6] },
  { id: 'q-fe-jealous', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-song', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-hug', category: 'feelings', minAge: 3, followUps: [3, 6] },
  { id: 'q-fe-dreading', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-sorry', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-happy-tears', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-energy', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-alone-time', category: 'feelings', minAge: 7, followUps: [7, 10] },
  { id: 'q-fe-turned-good', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-safe', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-shy', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-mood-boost', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-big-strong', category: 'feelings', minAge: 3, followUps: [3, 6] },
  { id: 'q-fe-hard-to-say', category: 'feelings', minAge: 9, followUps: [9, 12] },
  { id: 'q-fe-gets-me', category: 'feelings', minAge: 7, followUps: [7, 10] },
  { id: 'q-fe-bored', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-disappointed', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-relief', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-week-word', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-kind-to-self', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-giddy', category: 'feelings', minAge: 3, followUps: [3, 6] },
  { id: 'q-fe-change', category: 'feelings', minAge: 7, followUps: [7, 10] },
  { id: 'q-fe-miss', category: 'feelings', minAge: 5, followUps: [5, 8] },
  { id: 'q-fe-compliment', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-tense-body', category: 'feelings', minAge: 7, followUps: [7, 10] },
  { id: 'q-fe-best-feeling', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-unfair', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-crying', category: 'feelings', minAge: 7, followUps: [7, 10] },
  { id: 'q-fe-untold', category: 'feelings', minAge: 6, followUps: [6, 9] },
  { id: 'q-fe-keep-moment', category: 'feelings', minAge: 4, followUps: [4, 7] },
  { id: 'q-fe-grumpy', category: 'feelings', minAge: 4, followUps: [4, 7] },

  { id: 'q-dr-instant-skill', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dr-job-for-a-day', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dr-own-place', category: 'dreams', minAge: 5, followUps: [5, 8] },
  { id: 'q-dr-adventure', category: 'dreams', minAge: 5, followUps: [5, 8] },
  { id: 'q-dr-meet', category: 'dreams', minAge: 6, followUps: [6, 9] },
  { id: 'q-dr-night-dream', category: 'dreams', minAge: 3, followUps: [3, 6] },
  { id: 'q-dr-build', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dr-record', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dr-someday-list', category: 'dreams', minAge: 7, followUps: [7, 10] },
  { id: 'q-dr-secret-dream', category: 'dreams', minAge: 9, followUps: [9, 12] },
  { id: 'q-dr-teach', category: 'dreams', minAge: 5, followUps: [5, 8] },
  { id: 'q-dr-known-for', category: 'dreams', minAge: 6, followUps: [6, 9] },
  { id: 'q-dr-used-to-want', category: 'dreams', minAge: 6, followUps: [6, 9] },
  { id: 'q-dr-instrument', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dr-special-night', category: 'dreams', minAge: 3, followUps: [3, 6] },
  { id: 'q-dr-help-later', category: 'dreams', minAge: 5, followUps: [5, 8] },
  { id: 'q-dr-family-someday', category: 'dreams', minAge: 3, followUps: [3, 6] },
  { id: 'q-dr-try-sport', category: 'dreams', minAge: 4, followUps: [4, 7] },
  { id: 'q-dr-long-journey', category: 'dreams', minAge: 5, followUps: [5, 8] },
  { id: 'q-dr-write-book', category: 'dreams', minAge: 5, followUps: [5, 8] },
  { id: 'q-fu-in-a-year', category: 'future', minAge: 4, followUps: [4, 7] },
  { id: 'q-fu-week-goal', category: 'future', minAge: 5, followUps: [5, 8] },
  { id: 'q-fu-predict-week', category: 'future', minAge: 6, followUps: [6, 9] },
  { id: 'q-fu-very-old', category: 'future', minAge: 4, followUps: [4, 7] },
  { id: 'q-fu-normal-invention', category: 'future', minAge: 7, followUps: [7, 10] },
  { id: 'q-fu-new-habit', category: 'future', minAge: 6, followUps: [6, 9] },
  { id: 'q-fu-school-later', category: 'future', minAge: 6, followUps: [6, 9] },
  { id: 'q-fu-next-break', category: 'future', minAge: 4, followUps: [4, 7] },
  { id: 'q-fu-self-promise', category: 'future', minAge: 8, followUps: [8, 11] },
  { id: 'q-fu-pass-on', category: 'future', minAge: 8, followUps: [8, 11] },
  { id: 'q-fu-good-tomorrow', category: 'future', minAge: 5, followUps: [5, 8] },
  { id: 'q-fu-ask-in-five', category: 'future', minAge: 9, followUps: [9, 12] },
  { id: 'q-fu-future-homes', category: 'future', minAge: 5, followUps: [5, 8] },
  { id: 'q-fu-not-yet-allowed', category: 'future', minAge: 4, followUps: [4, 7] },
  { id: 'q-fu-this-season', category: 'future', minAge: 4, followUps: [4, 7] },
  { id: 'q-fu-friends-later', category: 'future', minAge: 7, followUps: [7, 10] },
  { id: 'q-fu-new-tradition', category: 'future', minAge: 4, followUps: [4, 7] },
  { id: 'q-fu-hope-for-other', category: 'future', minAge: 5, followUps: [5, 8] },
  { id: 'q-fu-us-in-ten', category: 'future', minAge: 6, followUps: [6, 9] },
  { id: 'q-fu-first-time-year', category: 'future', minAge: 4, followUps: [4, 7] },

  // Holidays (asked around the holiday that refers to them)
  { id: 'h-newyear', category: 'holidays', minAge: 4, followUps: [4, 7], holiday: true },
  { id: 'h-epiphany', category: 'holidays', minAge: 4, followUps: [4, 7], holiday: true },
  { id: 'h-kingsday', category: 'holidays', minAge: 4, followUps: [4, 7], holiday: true },
  { id: 'h-childrens-day', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-keti-koti', category: 'holidays', minAge: 6, followUps: [6, 9], holiday: true },
  { id: 'h-sint-maarten', category: 'holidays', minAge: 3, followUps: [3, 6], holiday: true },
  { id: 'h-sinterklaas', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-muertos', category: 'holidays', minAge: 4, followUps: [4, 8], holiday: true },
  { id: 'h-mothers', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-fathers', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-thanksgiving', category: 'holidays', minAge: 3, followUps: [3, 8], holiday: true },
  { id: 'h-easter', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-christmas', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-eid-fitr', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-eid-adha', category: 'holidays', minAge: 4, followUps: [4, 8], holiday: true },
  { id: 'h-rosh', category: 'holidays', minAge: 5, followUps: [5, 9], holiday: true },
  { id: 'h-hanukkah', category: 'holidays', minAge: 3, followUps: [3, 8], holiday: true },
  { id: 'h-holi', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-diwali', category: 'holidays', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'h-lunar', category: 'holidays', minAge: 4, followUps: [4, 7], holiday: true },
  { id: 'h-midautumn', category: 'holidays', minAge: 4, followUps: [4, 7], holiday: true },

  // Family days (asked on a birthday, holiday or other day the family added)
  { id: 'q-birthday', category: 'special', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'q-vacation-best', category: 'special', minAge: 3, followUps: [3, 7], holiday: true },
  { id: 'q-vacation-new', category: 'special', minAge: 4, followUps: [3, 7], holiday: true },
  { id: 'q-anniversary', category: 'special', minAge: 4, followUps: [3, 7], holiday: true },
  { id: 'q-special-day', category: 'special', minAge: 3, followUps: [3, 7], holiday: true },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTION_CATALOG.map((q) => [q.id, q]),
);
