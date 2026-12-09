import assert from 'node:assert/strict';
import { migrateData } from '@/data/migrate';
import { createDemoData, createEmptyData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { dictionaries } from '@/i18n';

// Optional sharing is opt-in.
assert.equal(DEFAULT_SETTINGS.shareFeedback, false);
assert.equal(createEmptyData('en', 'INT').settings.shareFeedback, false);
// Older installs that had it on by default are reset once (nothing was ever sent)…
const old = createDemoData(DEFAULT_SETTINGS);
const legacy = { ...old, settings: { ...old.settings, shareFeedback: true, privacyVersion: undefined } };
assert.equal(migrateData(legacy).data.settings.shareFeedback, false);
// …but an explicit choice made after that is kept.
const chosen = { ...old, settings: { ...old.settings, shareFeedback: true, privacyVersion: 1 } };
assert.equal(migrateData(chosen).data.settings.shareFeedback, true);

// English is the default and fallback language.
assert.equal(DEFAULT_SETTINGS.locale, 'en');
assert.equal(migrateData({ ...old, settings: { ...old.settings, locale: 'xx' as never } }).data.settings.locale, 'en');

// Reminders never contain names or answers: the texts used have no placeholders.
for (const [locale, dict] of Object.entries(dictionaries)) {
  for (const key of ['reminderTitle', 'reminderBody'] as const) {
    assert.ok(!/[{}]/.test(dict.notifications[key]), `${locale} notifications.${key} has no personal placeholders`);
  }
}

console.log('privacy tests passed');
