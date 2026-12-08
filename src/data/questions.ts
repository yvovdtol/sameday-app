import type { Question } from '@/domain/types';

/**
 * Sample question library (prototype).
 * minAge: youngest age for which the question works at the table.
 * youngText: simpler phrasing used for children of roughly 3–7.
 */
export const QUESTIONS: Question[] = [
  // Gratitude
  {
    id: 'q-grateful-person',
    category: 'gratitude',
    minAge: 4,
    text: { nl: 'Voor wie ben je dankbaar, en waarom?', en: 'Who are you grateful for, and why?' },
    youngText: { nl: 'Van wie hou je heel veel?', en: 'Who do you love very much?' },
  },
  {
    id: 'q-small-thing',
    category: 'gratitude',
    minAge: 4,
    text: {
      nl: 'Welk klein ding maakte je vandaag blij?',
      en: 'What small thing made you happy today?',
    },
    youngText: { nl: 'Waar moest je vandaag om lachen?', en: 'What made you laugh today?' },
  },
  {
    id: 'q-thank-someone',
    category: 'gratitude',
    minAge: 6,
    text: {
      nl: 'Wie zou je eigenlijk eens moeten bedanken?',
      en: 'Who should you actually thank sometime?',
    },
  },
  // Feelings
  {
    id: 'q-brave',
    category: 'feelings',
    minAge: 4,
    text: {
      nl: 'Wanneer voelde je je de laatste tijd echt dapper?',
      en: 'When did you last feel really brave?',
    },
    youngText: { nl: 'Wanneer was jij dapper?', en: 'When were you brave?' },
  },
  {
    id: 'q-weather',
    category: 'feelings',
    minAge: 3,
    text: {
      nl: 'Als je gevoel van vandaag een soort weer was, wat zou het dan zijn?',
      en: "If today's mood were a kind of weather, what would it be?",
    },
    youngText: {
      nl: 'Was je vandaag een zonnetje, een wolkje of een regenbui?',
      en: 'Were you a sunshine, a cloud or a rain shower today?',
    },
  },
  {
    id: 'q-worry',
    category: 'feelings',
    minAge: 10,
    text: {
      nl: 'Wat houdt je hoofd de laatste tijd bezig?',
      en: "What's been on your mind lately?",
    },
  },
  {
    id: 'q-comfort',
    category: 'feelings',
    minAge: 4,
    text: {
      nl: 'Wat helpt jou als je verdrietig bent?',
      en: 'What helps you when you feel sad?',
    },
  },
  // Dreams
  {
    id: 'q-superpower',
    category: 'dreams',
    minAge: 3,
    text: {
      nl: 'Welke superkracht zou je willen hebben, en wat zou je ermee doen?',
      en: 'Which superpower would you like, and what would you do with it?',
    },
    youngText: { nl: 'Welke superkracht wil jij?', en: 'Which superpower do you want?' },
  },
  {
    id: 'q-grow-up',
    category: 'dreams',
    minAge: 4,
    text: {
      nl: 'Wat wil je later worden, of wat wil je nog leren?',
      en: 'What do you want to be later, or what would you still like to learn?',
    },
    youngText: { nl: 'Wat wil jij later worden?', en: 'What do you want to be when you grow up?' },
  },
  {
    id: 'q-perfect-day',
    category: 'dreams',
    minAge: 5,
    text: {
      nl: 'Hoe ziet jouw perfecte dag eruit, van ontbijt tot bedtijd?',
      en: 'What does your perfect day look like, from breakfast to bedtime?',
    },
    youngText: { nl: 'Wat zou je de hele dag willen doen?', en: 'What would you like to do all day?' },
  },
  // Family
  {
    id: 'q-family-trait',
    category: 'family',
    minAge: 5,
    text: {
      nl: 'Wat vind je typisch iets voor ons gezin?',
      en: "What's something that's typically 'us' as a family?",
    },
    youngText: { nl: 'Wat doen wij samen het liefst?', en: 'What do we love doing together?' },
  },
  {
    id: 'q-learn-from',
    category: 'family',
    minAge: 7,
    text: {
      nl: 'Wat heb je van iemand aan deze tafel geleerd?',
      en: 'What have you learned from someone at this table?',
    },
  },
  {
    id: 'q-favorite-together',
    category: 'family',
    minAge: 3,
    text: {
      nl: 'Wat is je favoriete herinnering aan iets wat we samen deden?',
      en: "What's your favourite memory of something we did together?",
    },
    youngText: { nl: 'Wat vond je leuk om samen te doen?', en: 'What did you enjoy doing together?' },
  },
  // Imagination
  {
    id: 'q-animal',
    category: 'imagination',
    minAge: 3,
    text: {
      nl: 'Als je een dier kon zijn, welk dier zou je dan zijn?',
      en: 'If you could be an animal, which one would you be?',
    },
    youngText: { nl: 'Welk dier wil jij zijn?', en: 'Which animal would you be?' },
  },
  {
    id: 'q-invent',
    category: 'imagination',
    minAge: 5,
    text: {
      nl: 'Welke uitvinding zou het leven van iedereen beter maken?',
      en: "Which invention would make everyone's life better?",
    },
    youngText: { nl: 'Wat zou jij willen uitvinden?', en: 'What would you like to invent?' },
  },
  {
    id: 'q-time-travel',
    category: 'imagination',
    minAge: 7,
    text: {
      nl: 'Als je één dag kon tijdreizen, waar en wanneer zou je heen gaan?',
      en: 'If you could time travel for one day, where and when would you go?',
    },
  },
  // Values
  {
    id: 'q-kindness',
    category: 'values',
    minAge: 4,
    text: {
      nl: 'Wat was het liefste dat iemand deze week voor je deed?',
      en: 'What was the kindest thing someone did for you this week?',
    },
    youngText: { nl: 'Wie was er lief voor jou?', en: 'Who was kind to you?' },
  },
  {
    id: 'q-friend',
    category: 'values',
    minAge: 5,
    text: {
      nl: 'Wat maakt iemand een goede vriend?',
      en: 'What makes someone a good friend?',
    },
    youngText: { nl: 'Waarom is je vriendje of vriendinnetje leuk?', en: 'Why is your friend fun?' },
  },
  {
    id: 'q-change-world',
    category: 'values',
    minAge: 9,
    text: {
      nl: 'Als je één ding aan de wereld mocht veranderen, wat zou dat zijn?',
      en: 'If you could change one thing about the world, what would it be?',
    },
  },
  {
    id: 'q-proud',
    category: 'values',
    minAge: 4,
    text: {
      nl: 'Waar ben je trots op?',
      en: 'What are you proud of?',
    },
  },
  // Memories
  {
    id: 'q-earliest',
    category: 'memories',
    minAge: 6,
    text: {
      nl: 'Wat is je allereerste herinnering?',
      en: 'What is your very first memory?',
    },
  },
  {
    id: 'q-best-year',
    category: 'memories',
    minAge: 7,
    text: {
      nl: 'Wat was het mooiste moment van het afgelopen jaar?',
      en: 'What was the best moment of the past year?',
    },
  },
  {
    id: 'q-funny',
    category: 'memories',
    minAge: 4,
    text: {
      nl: 'Wat is het grappigste dat je ooit hebt meegemaakt?',
      en: "What's the funniest thing that ever happened to you?",
    },
    youngText: { nl: 'Wat was er ooit heel grappig?', en: 'What was ever really funny?' },
  },
  // Future
  {
    id: 'q-next-year',
    category: 'future',
    minAge: 6,
    text: {
      nl: 'Wat hoop je dat er volgend jaar gebeurt?',
      en: 'What do you hope will happen next year?',
    },
  },
  {
    id: 'q-learn-skill',
    category: 'future',
    minAge: 5,
    text: {
      nl: 'Wat wil je dit jaar nog leren?',
      en: 'What would you like to learn this year?',
    },
  },
  {
    id: 'q-letter-future',
    category: 'future',
    minAge: 10,
    text: {
      nl: 'Wat zou je tegen jezelf over tien jaar willen zeggen?',
      en: 'What would you like to tell yourself ten years from now?',
    },
  },

  // Holiday questions
  {
    id: 'h-christmas',
    category: 'holidays',
    holidayId: 'christmas',
    minAge: 3,
    text: {
      nl: 'Welke kersttraditie mag van jou nooit verdwijnen?',
      en: 'Which Christmas tradition should never disappear?',
    },
    youngText: { nl: 'Wat vind je het leukst aan kerst?', en: 'What do you like most about Christmas?' },
  },
  {
    id: 'h-sinterklaas',
    category: 'holidays',
    holidayId: 'sinterklaas',
    minAge: 3,
    text: {
      nl: 'Welk cadeau of gedicht van Sinterklaas vergeet je nooit?',
      en: 'Which Sinterklaas gift or poem will you never forget?',
    },
  },
  {
    id: 'h-newyear',
    category: 'holidays',
    holidayId: 'new-year',
    minAge: 4,
    text: {
      nl: 'Waar kijk je het meest naar uit in het nieuwe jaar?',
      en: 'What are you most looking forward to in the new year?',
    },
  },
  {
    id: 'h-kingsday',
    category: 'holidays',
    holidayId: 'kings-day',
    minAge: 4,
    text: {
      nl: 'Als jij één dag koning(in) was, wat zou je dan doen?',
      en: 'If you were king or queen for a day, what would you do?',
    },
  },
  {
    id: 'h-easter',
    category: 'holidays',
    holidayId: 'easter',
    minAge: 3,
    text: {
      nl: 'Wat is voor jou een teken dat de lente begint?',
      en: 'What tells you that spring has begun?',
    },
  },
  {
    id: 'h-eid-fitr',
    category: 'holidays',
    holidayId: 'eid-al-fitr',
    minAge: 3,
    text: {
      nl: 'Met wie zou je het Suikerfeest het liefst willen vieren?',
      en: 'Who would you most like to celebrate Eid al-Fitr with?',
    },
  },
  {
    id: 'h-eid-adha',
    category: 'holidays',
    holidayId: 'eid-al-adha',
    minAge: 4,
    text: {
      nl: 'Hoe kunnen wij iets delen met mensen die het minder hebben?',
      en: 'How can we share something with people who have less?',
    },
  },
  {
    id: 'h-hanukkah',
    category: 'holidays',
    holidayId: 'hanukkah',
    minAge: 3,
    text: {
      nl: 'Wat brengt voor jou licht in een donkere tijd?',
      en: 'What brings light to you in a dark time?',
    },
    youngText: { nl: 'Waar word jij vrolijk van als het donker is?', en: 'What cheers you up when it is dark?' },
  },
  {
    id: 'h-rosh',
    category: 'holidays',
    holidayId: 'rosh-hashanah',
    minAge: 5,
    text: {
      nl: 'Wat wil je dit nieuwe jaar anders of beter doen?',
      en: 'What would you like to do differently this new year?',
    },
  },
  {
    id: 'h-diwali',
    category: 'holidays',
    holidayId: 'diwali',
    minAge: 3,
    text: {
      nl: 'Wie is voor jou een lichtje in je leven?',
      en: 'Who is a light in your life?',
    },
  },
  {
    id: 'h-holi',
    category: 'holidays',
    holidayId: 'holi',
    minAge: 3,
    text: {
      nl: 'Welke kleur past bij jou vandaag, en waarom?',
      en: 'Which colour fits you today, and why?',
    },
  },
  {
    id: 'h-lunar',
    category: 'holidays',
    holidayId: 'lunar-new-year',
    minAge: 4,
    text: {
      nl: 'Welk geluk wens je ons gezin voor het nieuwe jaar?',
      en: 'What good fortune do you wish our family for the new year?',
    },
  },
  {
    id: 'h-midautumn',
    category: 'holidays',
    holidayId: 'mid-autumn',
    minAge: 4,
    text: {
      nl: 'Aan wie denk je als je naar de volle maan kijkt?',
      en: 'Who do you think of when you look at the full moon?',
    },
  },
  {
    id: 'h-thanksgiving',
    category: 'holidays',
    holidayId: 'thanksgiving',
    minAge: 3,
    text: {
      nl: 'Waar ben je dit jaar het meest dankbaar voor?',
      en: 'What are you most thankful for this year?',
    },
  },
  {
    id: 'h-mothers',
    category: 'holidays',
    holidayId: 'mothers-day',
    minAge: 3,
    text: {
      nl: 'Wat is iets wat mama (of een andere moederfiguur) heel goed kan?',
      en: 'What is something mum (or another mother figure) is really good at?',
    },
  },
  {
    id: 'h-fathers',
    category: 'holidays',
    holidayId: 'fathers-day',
    minAge: 3,
    text: {
      nl: 'Wat is iets wat papa (of een andere vaderfiguur) heel goed kan?',
      en: 'What is something dad (or another father figure) is really good at?',
    },
  },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);
