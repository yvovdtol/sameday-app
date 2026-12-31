/**
 * Hand-picked rules for *when* a regular question fits. They never change a
 * wording or an id: a question outside its time simply waits for a better day.
 */

/**
 * The very first evening. Easy for everyone from about three years old, warm,
 * and fun to read back a year later. Any other question may follow later.
 */
export const FIRST_QUESTIONS: readonly string[] = [
  'q-favorite-together', 'q-happy-place', 'q-superpower', 'q-animal', 'q-good-at-other', 'q-same-as', 'q-dream-trip',
  'q-fa-family-animal',
];

/** Days between two questions from the same group below. */
export const SIMILAR_REST_DAYS = 45;

/** Different questions that lead to nearly the same conversation. */
export const SIMILAR_QUESTIONS: readonly (readonly string[])[] = [
  // Animals and pets
  ['q-animal', 'q-fa-family-animal', 'q-kn-animal-like', 'q-fv-animal', 'q-im-bird-view'],
  ['q-talk-animals', 'q-animals-languages', 'q-di-animals-babies', 'q-va-animal-feelings'],
  ['q-st-pets', 'q-dr-dream-pet', 'q-di-dragon-unicorn', 'q-st-pets-family', 'q-di-cat-dog', 'q-st-cats-dogs'],
  ['q-wo-protect-animal', 'q-dr-animal-work', 'q-dr-animal-together', 'q-wo-wild-animal', 'q-wo-migration'],
  // Superpowers and heroes
  ['q-superpower', 'q-fa-superpower', 'q-kn-their-superpower', 'q-hu-useless-power', 'q-im-hero-name'],
  ['q-va-hero', 'q-kn-their-hero'],
  // Proud and good at
  ['q-proud', 'q-kn-proud-of-them', 'q-fa-proud-of-us', 'q-dr-make-proud', 'q-me-proud-young'],
  ['q-family-strength', 'q-good-at-other', 'q-kn-hidden-talent', 'q-funny-talent', 'q-dr-skill-to-master', 'q-st-everyone-talent', 'q-kn-admire-trait'],
  ['q-kn-three-words', 'q-fa-three-words'],
  ['q-same-as', 'q-kn-different-from', 'q-fa-most-alike'],
  // Feelings
  ['q-fe-calm-down', 'q-fe-grumpy', 'q-fe-anger-signs', 'q-fe-unfair', 'q-fair'],
  ['q-comfort', 'q-fe-comfort-others', 'q-fe-comfort-object', 'q-fe-crying', 'q-fe-happy-tears', 'q-kn-what-i-need'],
  ['q-brave', 'q-va-courage', 'q-fe-feel-braver', 'q-va-brave-different', 'q-va-ask-help'],
  ['q-fe-used-to-fear', 'q-fe-dreading', 'q-kn-their-fear', 'q-me-scary-ended-well', 'q-fe-nervous-good'],
  // Sorry, thank you, presents
  ['q-fe-sorry', 'q-fa-make-up', 'q-va-forgive', 'q-st-sorry-fixes', 'q-va-make-up-friend', 'q-va-good-apology', 'q-gr-apology-accepted'],
  ['q-grateful-person', 'q-gr-friend', 'q-thank-someone', 'q-gr-at-table', 'q-gr-thank-yourself', 'q-va-thank-you'],
  ['q-gr-gift-not-thing', 'q-me-gift-given', 'q-me-present-received', 'q-di-give-get', 'q-st-homemade-gift', 'q-kn-free-gift'],
  // Friends
  ['q-friend', 'q-gr-friend', 'q-gr-learned-friend', 'q-dr-friend-day'],
  ['q-di-one-or-many-friends', 'q-st-several-best-friends', 'q-va-different-friend', 'q-st-friends-family'],
  // Laughing
  ['q-joke', 'q-hu-worst-jokes', 'q-hu-table-joke', 'q-hu-pun', 'q-fa-saying'],
  ['q-funny', 'q-hu-funniest-today', 'q-hu-laughed-together', 'q-hu-wrong-moment', 'q-gr-laugh-with', 'q-kn-make-laugh', 'q-hu-laugh'],
  // Food
  ['q-family-recipe', 'q-fa-recipe-keep', 'q-dr-signature-dish', 'q-fa-cook-together', 'q-fa-best-cook', 'q-me-first-cooked'],
  ['q-kn-guess-food', 'q-kn-guess-dislike', 'q-kn-cook-tonight', 'q-gr-happy-food', 'q-fv-festive-dish'],
  ['q-fv-breakfast', 'q-st-breakfast-best', 'q-di-breakfast-dinner'],
  ['q-wo-dish', 'q-fu-try-food', 'q-di-new-or-favourite-dish', 'q-hu-food-combo'],
  ['q-st-dessert', 'q-fv-dessert', 'q-fv-snack', 'q-sweet-salty'],
  // Travel and places
  ['q-dream-trip', 'q-visit-country', 'q-dr-dream-trip', 'q-fa-week-anywhere', 'q-fu-go-back', 'q-wo-map-point', 'q-wo-live-abroad', 'q-wo-postcard'],
  ['q-dr-long-journey', 'q-di-train-plane', 'q-fu-transport', 'q-me-long-trip', 'q-fa-car-trips'],
  ['q-dream-house', 'q-di-sea-mountains', 'q-di-treehouse-boat', 'q-di-city-village', 'q-wo-homes-elsewhere', 'q-fu-future-homes'],
  // Time and growing up
  ['q-time-travel', 'q-past-future', 'q-di-minds-future', 'q-di-meet-past-future'],
  ['q-little-you', 'q-me-young-show', 'q-me-food-little', 'q-me-lullaby', 'q-me-childhood-adventure', 'q-me-summers', 'q-me-rainy-days'],
  ['q-fu-very-old', 'q-fu-at-eighteen', 'q-fu-growing-up', 'q-fu-understand-later', 'q-letter-future', 'q-fu-ask-in-five'],
  ['q-grow-up', 'q-dr-used-to-want', 'q-dr-dream-job-day'],
  ['q-me-first-memory-of', 'q-kn-first-meet', 'q-kn-first-meeting', 'q-kn-first-impression'],
  // Free days, weather and seasons
  ['q-perfect-day', 'q-fa-day-off', 'q-kn-their-perfect-day', 'q-fa-weekend-morning', 'q-di-cosy-adventure', 'q-st-no-plans'],
  ['q-gr-season', 'q-fv-season', 'q-di-summer-winter', 'q-fu-this-season', 'q-fu-season-ahead', 'q-im-fifth-season'],
  ['q-gr-weather', 'q-im-weather-maker', 'q-fe-weather-mood', 'q-st-rain', 'q-fa-rainy-day', 'q-weather'],
  // Inventions
  ['q-invent', 'q-fu-normal-invention', 'q-wo-big-change-invention'],
  ['q-im-robot', 'q-im-fun-machine', 'q-st-robots-chores'],
  // Music, books and films
  ['q-fav-song', 'q-fa-our-song', 'q-kn-their-song', 'q-fe-song', 'q-me-song-back', 'q-im-song-colour'],
  ['q-dr-instrument', 'q-st-instrument-all', 'q-im-new-instrument', 'q-di-draw-play'],
  ['q-fv-character', 'q-kn-character-like', 'q-im-dinner-character', 'q-dr-meet', 'q-im-live-in-story'],
  ['q-fa-film', 'q-dr-make-film', 'q-dr-write-book', 'q-im-dream-movie'],
  ['q-st-bedtime', 'q-st-adult-bedtime', 'q-di-no-bedtime-no-tidy', 'q-fa-bedtime-ritual'],
  ['q-fv-clothing-now', 'q-me-favorite-clothes', 'q-st-clothes-say'],
];

/** Months (1–12) and weekdays (0 = Sunday) on which a question makes sense. */
export interface QuestionTime {
  months?: readonly number[];
  weekdays?: readonly number[];
}

const LOOKING_AHEAD: QuestionTime = { months: [1, 2, 3, 4, 5, 6, 7, 8, 9] };
const LOOKING_BACK: QuestionTime = { months: [7, 8, 9, 10, 11, 12] };
const NEXT_YEAR: QuestionTime = { months: [9, 10, 11, 12] };

/** Questions that say "this year", "next year", "this weekend" or "this morning". */
export const QUESTION_TIMES: Readonly<Record<string, QuestionTime>> = {
  // "What would you like to … this year?" is odd in December.
  'q-learn-skill': LOOKING_AHEAD,
  'q-fu-first-time-year': LOOKING_AHEAD,
  'q-fu-know-better': LOOKING_AHEAD,
  'q-fu-change-room': LOOKING_AHEAD,
  // "What did you … this year?" is odd in January.
  'q-me-lifelong-lesson': LOOKING_BACK,
  'q-kn-their-best-day': LOOKING_BACK,
  'q-gr-glad-met': LOOKING_BACK,
  'q-gr-change-better': LOOKING_BACK,
  // "Next year" should feel close by.
  'q-next-year': NEXT_YEAR,
  'q-fu-next-year-same': NEXT_YEAR,
  'q-fu-word-next-year': NEXT_YEAR,
  // Days of the week.
  'q-fa-weekend-wish': { weekdays: [3, 4, 5, 6] },
  'q-fe-walking-in': { weekdays: [1, 2, 3, 4, 5] },
};

const GROUPS_OF = new Map<string, number[]>();
SIMILAR_QUESTIONS.forEach((ids, group) => {
  for (const id of ids) GROUPS_OF.set(id, [...(GROUPS_OF.get(id) ?? []), group]);
});

/** Groups of look-alike questions that a question belongs to (usually none or one). */
export const similarGroups = (id: string): readonly number[] => GROUPS_OF.get(id) ?? [];
