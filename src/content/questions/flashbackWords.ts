import type { Locale } from '@/domain/types';

/**
 * A light question can still get a sad answer ("Grandma's, but she died").
 * Family Flashback therefore leaves an evening out as soon as one of its
 * answers contains one of these words. This is a simple check on the phone
 * itself, not a perfect one: families can always leave a memory out too.
 *
 * - a word matches everything that starts with it ("overled" → "overleden")
 * - `=word` matches that word only
 * - words with a space are matched as a phrase
 * Leaving out too much is fine; there are plenty of other memories.
 */
const SENSITIVE: Record<Locale, string[]> = {
  nl: ['=dood', '=doden', '=dode', 'doodga', 'gestorven', 'sterven', '=sterft', 'overled', 'overlijd', 'begraf', 'begraaf', 'crematie', 'hemel', 'mis je', 'ik mis', 'gemist', 'kanker', 'ziek', 'operatie', 'verdriet', '=verdrietig', 'huil', 'eenza', 'alleen gelaten', '=bang', '=angst', 'angstig', 'zorgen over', 'scheid', '=uit elkaar', 'gepest', 'pesten', '=pest', 'ruzie', '=haat', '=stom', 'lelijk', '=dik', 'depress', 'geheim', 'ontslag', 'ongeluk', 'oorlog', '=boos', 'pijn', 'miskraam', 'schaam'],
  en: ['=dead', '=death', '=die', '=died', '=dies', '=dying', 'passed away', 'funeral', 'cremat', 'heaven', 'grief', 'griev', 'i miss', 'miss him', 'miss her', 'miss them', 'missing', 'cancer', '=ill', 'illness', '=sick', 'hospital', 'surgery', '=sad', 'sadness', '=cry', 'crying', 'cried', 'lonely', 'afraid', 'scared', 'anxi', 'worried', 'worry', 'divorc', 'separated', 'split up', 'bully', 'bullied', 'fight', 'argu', '=hate', 'hates', 'stupid', 'ugly', '=fat', 'depress', 'secret', 'accident', '=war', 'angry', '=pain', 'hurt', 'miscarr', 'asham'],
  de: ['=tot', '=tote', '=toten', '=tod', 'gestorben', 'sterben', '=stirbt', 'verstorben', 'beerdig', 'begraben', 'himmel', 'vermiss', 'krebs', 'krank', 'operation', 'traurig', 'trauer', 'wein', 'einsam', '=angst', 'sorgen', 'scheidung', 'getrennt', 'trennung', 'mobb', 'gemobbt', 'streit', '=hasse', '=hass', '=dumm', 'hasslich', '=dick', 'depress', 'geheim', 'unfall', 'krieg', 'wutend', 'schmerz', 'fehlgeburt', 'scham'],
  fr: ['=mort', '=morte', '=morts', 'mourir', 'mourra', '=deces', 'decede', 'enterre', 'obseques', '=ciel', 'me manque', 'nous manque', 'cancer', 'malade', 'maladie', 'hopital', 'operation', 'triste', 'pleur', '=seul', '=seule', 'solitude', 'peur', 'inquiet', 'divorc', 'separe', 'harcel', 'disput', 'deteste', '=stupide', 'moche', '=gros', '=grosse', 'depress', 'deprim', 'secret', 'accident', 'guerre', 'colere', 'douleur', 'fausse couche', 'honte'],
  es: ['muert', 'murio', 'morir', '=muere', 'fallec', 'funeral', 'entierro', '=cielo', 'echo de menos', 'extrano a', 'cancer', 'enferm', 'hospital', 'operacion', 'triste', 'llor', '=solo', '=sola', 'soledad', 'miedo', 'preocup', 'divorc', 'separad', 'separaron', 'acoso', 'pelea', '=odio', 'estupid', '=feo', '=fea', '=gordo', '=gorda', 'depres', 'secreto', 'accidente', 'guerra', 'enfad', 'dolor', 'aborto', 'verguenza'],
  it: ['=morto', '=morta', '=morti', '=morte', 'morire', '=muore', 'mancat', 'mi manca', 'ci manca', 'funeral', '=cielo', 'cancro', 'tumore', 'malat', 'ospedale', 'operazione', 'triste', 'piang', 'pianto', '=solo', '=sola', 'solitudine', 'paura', 'preoccup', 'divorz', 'separat', 'bullis', 'litig', '=odio', 'stupid', 'brutt', '=grasso', '=grassa', 'depress', 'segreto', 'incidente', 'guerra', 'arrabbiat', 'dolore', 'aborto', 'vergogn'],
  pt: ['=morto', '=morta', '=morte', 'morreu', 'morrer', '=morre', 'falec', 'funeral', 'enterro', '=ceu', 'saudade', 'cancro', 'cancer', 'doente', 'doenca', 'hospital', 'operacao', 'triste', 'chor', 'sozinh', 'solidao', '=medo', 'preocup', 'divorc', 'separad', 'separaram', 'bullying', 'discuss', 'briga', 'zangad', '=odeio', '=odio', 'estupid', '=feio', '=feia', '=gordo', '=gorda', 'depress', 'segredo', 'acidente', 'guerra', '=dor', 'aborto', 'vergonha'],
  tr: ['oldu mu', 'olum', '=oldu', '=olen', 'olmus', 'vefat', 'cenaze', 'cennet', 'ozluyor', 'ozledi', 'kanser', 'hasta', 'ameliyat', 'uzgun', 'uzul', 'agla', 'yalniz', 'korku', 'korkuyor', 'endise', 'bosan', 'ayrildi', 'zorba', 'kavga', 'nefret', 'aptal', 'cirkin', 'sisman', 'depres', '=sir', 'kaza gecir', 'savas', 'kizgin', '=aci', 'utan'],
};

/** Answers that say nothing: no fun to guess. */
const EMPTY: Record<Locale, string[]> = {
  nl: ['weet ik niet', 'weet niet', 'ik weet het niet', 'geen idee', 'niks', 'niets', 'ja', 'nee', 'alles', 'geen'],
  en: ["i don't know", 'i dont know', "don't know", 'dont know', 'no idea', 'nothing', 'yes', 'no', 'everything', 'none', 'idk'],
  de: ['weiss nicht', 'weiß nicht', 'ich weiss nicht', 'ich weiß nicht', 'ich weiss es nicht', 'ich weiß es nicht', 'keine ahnung', 'nichts', 'ja', 'nein', 'alles'],
  fr: ['je ne sais pas', 'je sais pas', 'sais pas', 'aucune idee', 'rien', 'oui', 'non', 'tout'],
  es: ['no lo se', 'no se', 'ni idea', 'nada', 'si', 'no', 'todo'],
  it: ['non lo so', 'non so', 'nessuna idea', 'niente', 'si', 'no', 'tutto'],
  pt: ['nao sei', 'sei la', 'nenhuma ideia', 'nada', 'sim', 'nao', 'tudo'],
  tr: ['bilmiyorum', 'fikrim yok', 'hicbir sey', 'evet', 'hayir', 'hepsi'],
};

/** Lower case, no accents, words separated by single spaces. */
export const plainWords = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const compiled = new Map<Locale, { exact: Set<string>; stems: string[]; phrases: string[]; empty: Set<string> }>();
function lists(locale: Locale) {
  let c = compiled.get(locale);
  if (!c) {
    const isPhrase = (w: string) => w.includes(' ');
    const words = SENSITIVE[locale];
    c = {
      exact: new Set(words.filter((w) => w.startsWith('=') && !isPhrase(w)).map((w) => plainWords(w))),
      stems: words.filter((w) => !w.startsWith('=') && !isPhrase(w)).map(plainWords),
      phrases: words.filter(isPhrase).map((w) => ` ${plainWords(w)} `),
      empty: new Set(EMPTY[locale].map(plainWords)),
    };
    compiled.set(locale, c);
  }
  return c;
}

/** True when an answer may touch something sad or painful. */
export function soundsSensitive(text: string, locales: Iterable<Locale>): boolean {
  const plain = plainWords(text);
  const words = plain.split(' ');
  for (const l of locales) {
    const c = lists(l);
    if (words.some((w) => c.exact.has(w) || c.stems.some((s) => w.startsWith(s)))) return true;
    if (c.phrases.some((p) => ` ${plain} `.includes(p))) return true;
  }
  return false;
}

/** True for "no idea", "yes", "nothing" and the like. */
export function saysNothing(text: string, locales: Iterable<Locale>): boolean {
  const plain = plainWords(text);
  if (plain.length < 2) return true;
  for (const l of locales) if (lists(l).empty.has(plain)) return true;
  return false;
}
