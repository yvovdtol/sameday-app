import assert from 'node:assert/strict';
import { outdated, render } from '../scripts/site/build.mts';

// The public privacy page and terms follow the app's texts exactly.
assert.deepEqual(outdated(), [], 'site/ is out of date: run npm run site:build');
const privacy = render()['site/privacy/index.html'] as string;
for (const l of ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr']) assert.ok(privacy.includes(`<section id="${l}" lang="${l}">`), l);
assert.ok(privacy.includes('Concept · nog niet juridisch gecontroleerd'), 'draft marking stays visible');
assert.ok(privacy.includes('Updates van de app'), 'mentions the update check');
console.log('site tests passed');
