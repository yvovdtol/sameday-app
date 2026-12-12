import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LEGAL } from '@/config/legal';
import {
  clearTermsAcceptance,
  loadTermsAcceptance,
  saveTermsAcceptance,
  TERMS_KEY,
  termsCurrent,
} from '@/services/terms';

// Nothing accepted yet: the welcome screen asks for explicit acceptance.
await clearTermsAcceptance();
assert.equal(await loadTermsAcceptance(), null);
assert.equal(termsCurrent(null, LEGAL.version), false);
assert.equal(termsCurrent(undefined, LEGAL.version), false);

// Accepting stores only the version and the date, on this device.
await saveTermsAcceptance({ version: LEGAL.version, date: '2026-12-12' });
const stored = JSON.parse((await AsyncStorage.getItem(TERMS_KEY)) ?? 'null');
assert.deepEqual(Object.keys(stored).sort(), ['date', 'version']);
assert.ok(termsCurrent(await loadTermsAcceptance(), LEGAL.version));

// A new version of the terms asks again.
assert.equal(termsCurrent({ version: '0.9', date: '2026-01-01' }, LEGAL.version), false);

// Damaged value: treated as not accepted, never as accepted.
await AsyncStorage.setItem(TERMS_KEY, '{kapot');
assert.equal(await loadTermsAcceptance(), null);

// "Delete all data" removes the acceptance too.
await saveTermsAcceptance({ version: LEGAL.version, date: '2026-12-12' });
await clearTermsAcceptance();
assert.equal(await AsyncStorage.getItem(TERMS_KEY), null);

console.log('terms tests passed');
