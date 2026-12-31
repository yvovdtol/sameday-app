// Verzonnen gezin met jaren aan antwoorden, voor tests/device/gegevens.sh (niet versleuteld: de app leest dat ook).
import { writeFileSync } from 'node:fs';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { addDays, todayISO } from '@/utils/date';

const demo = createDemoData({ ...DEFAULT_SETTINGS, locale: 'nl', country: 'NL' });
const base = demo.entries[0];
const entries = Array.from({ length: 2600 }, (_, i) => ({
  ...base,
  id: `veel-${i}`,
  date: addDays(todayISO(), -1 - i),
  answers: base.answers.map((a) => ({ ...a, answer: `Pannenkoeken bij opa in de tuin, avond ${i}. `.repeat(5) })),
}));
// Een oudere catalogusversie: de app werkt de gegevens bij en bewaart ze dus meteen opnieuw.
writeFileSync(process.argv[2], JSON.stringify({ ...demo, onboarded: true, entries, settings: { ...demo.settings, locale: 'nl', catalogVersion: 2 } }));
