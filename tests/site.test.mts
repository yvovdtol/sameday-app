import assert from 'node:assert/strict';
import { outdated, render } from '../scripts/site/build.mts';

// The public privacy page and terms follow the app's texts exactly.
assert.deepEqual(outdated(), [], 'site/ is out of date: run npm run site:build');
const privacy = render()['site/privacy/index.html'] as string;
for (const l of ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr']) assert.ok(privacy.includes(`<section id="${l}" lang="${l}">`), l);
assert.ok(privacy.includes('Concept · nog niet juridisch gecontroleerd'), 'draft marking stays visible');
for (const must of ['Updates via Expo', 'Afweging gerechtvaardigd belang', 'Autoriteit Persoonsgegevens', 'Voor kinderen, in het kort', 'Versie 1.5 · 2026-12-19', 'Wie op iPhone een abonnement afsluit', 'App Store en TestFlight', 'Antwoorden inspreken', 'Back-up en herstel', 'Een vergeten code kunnen wij dus niet herstellen', 'Verplicht of vrijwillig', 'Deze website', 'Een kind mag dat zelf doen', 'Het stopt pas als die versie is bijgewerkt', 'Onze rol bij de gegevens op jullie toestel', '6 maanden nadat de vraag is afgehandeld', 'tot 30 dagen na afloop van de test', 'Yvo van der Tol', 'nog te bevestigen']) {
  assert.ok(privacy.includes(must), must);
}
assert.ok(!/\{(email|name|version|date)\}/.test(privacy), 'all placeholders filled');
const terms = render()['site/terms/index.html'] as string;
assert.ok(terms.includes('Geen vervanging voor professionele hulp'), 'terms: not professional help');
assert.ok(terms.includes('Ik ga akkoord en ga verder'), 'terms: explicit acceptance button named');
assert.ok(terms.includes('wij kunnen die gegevens niet herstellen'), 'terms: no recovery promise when moving to Google Play');
assert.ok(terms.includes('Abonnement op iPhone'), 'terms: iPhone subscription explained');
assert.ok(terms.includes('Een back-up maken en terugzetten blijft gratis'), 'terms: backup stays free');
assert.ok(privacy.includes('OFL-lora.txt') && privacy.includes('OFL-inter.txt'), 'font licences linked');
assert.ok(terms.includes('Deze voorwaarden beperken geen wettelijke rechten van gebruikers.'), 'terms: liability wording');
assert.ok(!/\{(email|name|version|date)\}/.test(terms), 'terms: all placeholders filled');
console.log('site tests passed');
