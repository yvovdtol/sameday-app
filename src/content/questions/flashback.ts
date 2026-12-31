/**
 * Which questions may be used for Family Flashback, the occasional family quiz
 * with the family's own older answers. Read one by one on 31-12-2026.
 *
 * This is an allow list: a question that is not here is never used. Left out
 * on purpose: worries, sadness, conflict, loss, health, apologies, secrets and
 * anything about another person at the table; also questions about one day or
 * week, performances ("pull a face") and answers that are only "agree".
 *
 * A safe question can still get a sad answer. Family Flashback therefore needs
 * its own way to leave a single memory out; this list does not replace that.
 */
export type FlashbackKind =
  /** Favourites and wishes: "Who said this?" and "Has your answer changed?" */
  | 'taste'
  /** Playful ideas and choices: "Who said this?" */
  | 'fantasy'
  /** Light childhood facts: "What was Dad's favourite toy?" */
  | 'past';

/** Favourites, wishes and plans. The answer often changes as someone grows. */
const TASTE = [
  'q-perfect-day', 'q-dream-trip', 'q-dream-house', 'q-fav-song', 'q-eat-every-day', 'q-fav-game', 'q-fav-spot-home',
  'q-fav-story', 'q-fav-hobby', 'q-grow-up', 'q-visit-country', 'q-nature-wonder', 'q-learn-skill', 'q-gr-happy-food',
  'q-gr-season', 'q-gr-sound', 'q-gr-smell', 'q-gr-favorite-place', 'q-gr-weather', 'q-gr-good-morning', 'q-gr-cosy',
  'q-dr-instant-skill', 'q-dr-job-for-a-day', 'q-dr-own-place', 'q-dr-adventure', 'q-dr-meet', 'q-dr-build',
  'q-dr-record', 'q-dr-teach', 'q-dr-known-for', 'q-dr-instrument', 'q-dr-special-night', 'q-dr-try-sport',
  'q-dr-write-book', 'q-dr-dream-trip', 'q-dr-dream-job-day', 'q-dr-skill-to-master', 'q-dr-tiny-dream',
  'q-dr-dream-pet', 'q-dr-grow-own', 'q-dr-start-club', 'q-dr-festival', 'q-dr-design-game', 'q-dr-vehicle',
  'q-dr-concert', 'q-dr-signature-dish', 'q-dr-perform', 'q-dr-make-film', 'q-dr-month-off', 'q-dr-name-something',
  'q-dr-extra-hour', 'q-dr-animal-work', 'q-dr-dare-ride', 'q-dr-museum', 'q-dr-photograph', 'q-dr-learn-dance',
  'q-dr-nature-sight', 'q-dr-craft', 'q-dr-animal-together', 'q-dr-magic-trick', 'q-dr-family-someday',
  'q-dr-friend-abroad', 'q-dr-sunrise', 'q-dr-before-birthday', 'q-fv-breakfast', 'q-fv-season', 'q-fv-animal',
  'q-fv-colour', 'q-fv-number', 'q-fv-subject', 'q-fv-film-snack', 'q-fv-character', 'q-fv-weekday',
  'q-fv-time-of-day', 'q-fv-motto', 'q-fv-sport', 'q-fv-fruit-veg', 'q-fv-treasure', 'q-fv-draw-make', 'q-fv-word',
  'q-fv-place-near', 'q-fv-celebration', 'q-fv-dessert', 'q-fv-clothing-now', 'q-fv-day-out', 'q-fv-drink',
  'q-fv-relax', 'q-fv-weekend-start', 'q-fv-snack', 'q-fv-music-kind', 'q-fv-outside-game', 'q-fv-flower-tree',
  'q-fv-letter', 'q-fv-sandwich', 'q-fv-kitchen-help', 'q-fv-planet', 'q-fv-swim-place', 'q-fv-shop',
  'q-fv-break-time', 'q-fv-hiding-spot', 'q-fv-wake-up', 'q-fv-bakery', 'q-fv-souvenir', 'q-fv-pattern',
  'q-fv-season-food', 'q-fv-festive-dish', 'q-fv-mug', 'q-fv-bug', 'q-fv-film-kind', 'q-wo-language', 'q-wo-dish',
  'q-wo-sky', 'q-wo-ask-scientist', 'q-wo-wonder', 'q-wo-live-abroad', 'q-wo-wild-animal', 'q-wo-landscape',
  'q-wo-festival-abroad', 'q-wo-game-elsewhere', 'q-wo-homes-elsewhere', 'q-wo-postcard', 'q-wo-map-point',
  'q-wo-flag', 'q-fu-new-habit', 'q-fu-not-yet-allowed', 'q-fu-first-thing-grown', 'q-fu-first-time-year',
  'q-fu-next-birthday', 'q-fu-go-back', 'q-fu-read-next', 'q-fu-try-food', 'q-fu-change-room', 'q-fu-very-old',
  'q-fu-at-eighteen',
] as const;

/** Imagination, inventions and light either-or choices. */
const FANTASY = [
  'q-superpower', 'q-animal', 'q-invent', 'q-time-travel', 'q-invisible', 'q-talk-animals', 'q-silly-name',
  'q-funny-talent', 'q-animal-sound', 'q-funniest-word', 'q-one-rule', 'q-future-world', 'q-im-ant-size',
  'q-im-new-holiday', 'q-im-toys-alive', 'q-im-own-planet', 'q-im-robot', 'q-im-secret-door', 'q-im-cloud',
  'q-im-magic-object', 'q-im-mix-animals', 'q-im-weather-maker', 'q-im-new-ending', 'q-im-backwards-day',
  'q-im-museum', 'q-im-be-object', 'q-im-new-colour', 'q-im-live-in-story', 'q-im-kids-city', 'q-im-pause-time',
  'q-im-fun-machine', 'q-im-dino-visit', 'q-im-sea-city', 'q-im-no-gravity', 'q-im-new-sport', 'q-im-ice-cream',
  'q-im-alien-guide', 'q-im-theme-ride', 'q-im-shadow-day', 'q-im-fifth-season', 'q-im-magic-seed',
  'q-im-walking-home', 'q-im-sky-message', 'q-im-own-show', 'q-im-snow-globe', 'q-im-dream-movie', 'q-im-bird-view',
  'q-im-giant-food', 'q-im-new-instrument', 'q-im-pocket-dragon', 'q-im-dinner-character', 'q-im-it-rains',
  'q-im-own-country', 'q-im-tiny-people', 'q-im-sixth-sense', 'q-im-moon-holiday', 'q-im-magic-pencil', 'q-im-potion',
  'q-im-treasure-map', 'q-im-message-bottle', 'q-im-lost-socks', 'q-im-friendly-ghost', 'q-im-giant-cake',
  'q-im-hero-name', 'q-im-two-of-you', 'q-im-song-colour', 'q-im-magic-bag', 'q-im-night-at-school',
  'q-im-royal-dinner', 'q-im-animal-school', 'q-im-walking-shoes', 'q-im-hundred-years', 'q-im-cloud-stairs',
  'q-im-fruit-sports', 'q-fa-team', 'q-fa-family-animal', 'q-fa-film', 'q-fa-flag', 'q-fa-home-name',
  'q-fa-superpower', 'q-fa-motto', 'q-fa-photo-pose', 'q-fa-family-games', 'q-hu-new-word', 'q-hu-silly-rule',
  'q-hu-useless-power', 'q-hu-entrance-sound', 'q-hu-worst-teacher', 'q-hu-talking-food', 'q-hu-cartoon-you',
  'q-hu-name-object', 'q-fu-normal-invention', 'q-fu-transport', 'q-fu-school-later', 'q-fu-future-homes',
  'q-fu-new-jobs', 'q-fu-food-future', 'q-fu-kids-play', 'q-fu-time-capsule', 'q-wo-deep-sea', 'q-wo-explorer',
  'q-fly-invisible', 'q-water-space', 'q-past-future', 'q-sweet-salty', 'q-small-giant', 'q-animals-languages',
  'q-di-sea-mountains', 'q-di-minds-future', 'q-di-early-late', 'q-di-summer-winter', 'q-di-dragon-unicorn',
  'q-di-teleport-run', 'q-di-forest-beach', 'q-di-cook-dishes', 'q-di-treehouse-boat', 'q-di-breathe-see',
  'q-di-sing-dance', 'q-di-city-village', 'q-di-sing-or-rhyme', 'q-di-tent-castle', 'q-di-breakfast-dinner',
  'q-di-space-pirate', 'q-di-draw-play', 'q-di-zookeeper-astronaut', 'q-di-cat-dog', 'q-di-animals-babies',
  'q-di-tiny-giant-pet', 'q-di-island-book-ball', 'q-di-cosy-adventure', 'q-di-picnic-restaurant',
  'q-di-sour-chocolate', 'q-di-animal-planet', 'q-di-rainbow-glow', 'q-di-coaster-wheel', 'q-di-read-listen',
  'q-di-screens-sweets', 'q-di-no-bedtime-no-tidy', 'q-di-hop-skip', 'q-di-icecream-cake',
] as const;

/** Light things from earlier years. */
const PAST = [
  'q-favorite-toy', 'q-dr-used-to-want', 'q-me-endless-game', 'q-me-secret-spot', 'q-me-favorite-clothes',
  'q-me-mixed-word', 'q-me-young-show', 'q-me-read-again', 'q-me-collection', 'q-me-food-little', 'q-me-costume',
  'q-me-den', 'q-me-nature-find', 'q-me-own-game', 'q-me-first-cooked', 'q-me-haircut', 'q-me-made-myself',
  'q-me-first-show', 'q-me-always-asked', 'q-me-learned-skill', 'q-me-amazing-sky', 'q-me-music-at-ten',
  'q-me-school-lunch', 'q-me-rainy-days', 'q-me-fair', 'q-me-muddy', 'q-hu-funny-outfit', 'q-hu-food-combo',
  'q-hu-weird-dream', 'q-hu-misheard-lyrics', 'q-hu-funniest-film', 'q-hu-clumsy', 'q-hu-funny-animal',
] as const;

const KINDS = new Map<string, FlashbackKind>([
  ...TASTE.map((id) => [id, 'taste'] as const),
  ...FANTASY.map((id) => [id, 'fantasy'] as const),
  ...PAST.map((id) => [id, 'past'] as const),
]);

/** All questions that Family Flashback may use. */
export const FLASHBACK_QUESTIONS: readonly string[] = [...KINDS.keys()];

/** How a question may be used in Family Flashback, or null when it may not. */
export const flashbackKind = (id: string): FlashbackKind | null => KINDS.get(id) ?? null;
