import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COMMERCE } from '@/config/commerce';
import { accessState, canAddMoments, effectiveNow, inFirstConversation, mergeAccess, sanitizeAccess, touchAccess } from '@/domain/access';
import { ACCESS_KEY, clearAccess, loadAccess, saveAccess } from '@/services/access';
import { ENCRYPTED_PREFIX } from '@/services/storage/dataCipher';

const ON = { enabled: true, trialDays: 14 };
const day = (n: number) => new Date(Date.UTC(2027, 2, 1 + n, 10));

// Payments are off in this build: everyone has full access and nothing is recorded.
assert.equal(COMMERCE.enabled, false);
assert.equal(COMMERCE.trialDays, 0, 'the store\'s free trial is used, not one of our own');
assert.equal(COMMERCE.storeTrialDays, 14);
assert.deepEqual(accessState({}, null, day(0)), { kind: 'freeBeta' });
assert.deepEqual(accessState({ trialStartedAt: day(-400).toISOString() }, null, day(0)), { kind: 'freeBeta' });
assert.deepEqual(touchAccess({}, day(0)), {}, 'no trial start while payments are off');
await saveAccess({});
assert.equal(await AsyncStorage.getItem(ACCESS_KEY), null, 'nothing stored while off');

// Store trial (owner's choice 19-12-2026): without a subscription from the store there is no access
// to new moments; the store's free trial counts as an active subscription.
const STORE = { enabled: true, trialDays: 0 };
assert.deepEqual(accessState({}, null, day(0), STORE), { kind: 'expired' });
assert.equal(canAddMoments(accessState({}, null, day(0), STORE)), false);
assert.equal(accessState({}, { active: true }, day(0), STORE).kind, 'subscribed');

// The first conversation is free (owner's choice 20-12-2026), then the subscription screen.
const none = { entries: [], highlights: [] };
assert.equal(inFirstConversation(none, '2027-03-01'), true, 'nothing saved yet');
assert.equal(inFirstConversation({ entries: [{ date: '2027-03-01' }], highlights: [{ date: '2027-03-01' }] }, '2027-03-01'), true, 'same evening');
assert.equal(inFirstConversation({ entries: [{ date: '2027-03-01' }], highlights: [] }, '2027-03-02'), false, 'next day');
assert.equal(inFirstConversation({ entries: [{ date: '2027-03-01' }], highlights: [{ date: '2027-03-02' }] }, '2027-03-02'), false, 'two days');
assert.equal(inFirstConversation({ entries: [], highlights: [{ date: '2027-02-20' }] }, '2027-03-01'), false, 'an earlier day');

// In-app trial (kept for a possible later switch).
const started = touchAccess({}, day(0), true);
assert.equal(started.trialStartedAt, day(0).toISOString());
assert.deepEqual(accessState(started, null, day(0), ON), { kind: 'trial', daysLeft: 14, endsAt: day(14).toISOString() });
assert.equal((accessState(started, null, day(13), ON) as { daysLeft: number }).daysLeft, 1);
assert.deepEqual(accessState(started, null, day(14), ON), { kind: 'expired' });
assert.equal(canAddMoments(accessState(started, null, day(20), ON)), false);
assert.equal(canAddMoments(accessState(started, null, day(2), ON)), true);
// The start never moves later.
assert.equal(touchAccess(started, day(5), true).trialStartedAt, started.trialStartedAt);

// Setting the clock back does not add trial days.
const seen = touchAccess(started, day(20), true);
assert.equal(seen.lastSeenAt, day(20).toISOString());
assert.deepEqual(effectiveNow(seen, day(3)), day(20));
assert.deepEqual(accessState(seen, null, day(3), ON), { kind: 'expired' });
assert.equal(touchAccess(seen, day(3), true).lastSeenAt, day(20).toISOString(), 'last seen never goes back');

// The subscription status comes from the store only.
assert.equal(accessState(seen, { active: true, expiresAt: day(40).toISOString() }, day(21), ON).kind, 'subscribed');
assert.equal(accessState(seen, { active: true, expiresAt: day(10).toISOString() }, day(21), ON).kind, 'expired', 'cached expiry passed');
assert.equal(accessState(seen, { active: false }, day(21), ON).kind, 'expired');
// A clock that was once far ahead (or a backup from such a phone) never locks out a subscriber.
assert.equal(accessState({ lastSeenAt: day(900).toISOString() }, { active: true, expiresAt: day(30).toISOString() }, day(5), STORE).kind, 'subscribed');

// Restoring a backup never restarts or extends the trial.
const fresh = touchAccess({}, day(30), true); // new phone, new install
const merged = mergeAccess(fresh, started);
assert.equal(merged.trialStartedAt, started.trialStartedAt, 'earliest start wins');
assert.equal(mergeAccess(started, fresh).trialStartedAt, started.trialStartedAt);
assert.equal(mergeAccess(seen, { lastSeenAt: day(1).toISOString() }).lastSeenAt, seen.lastSeenAt, 'latest seen wins');
assert.deepEqual(mergeAccess({}, undefined), {});
assert.deepEqual(mergeAccess({}, started), started);
// An old backup with a later (edited) start cannot move the start forward.
assert.equal(mergeAccess(started, { trialStartedAt: day(100).toISOString() }).trialStartedAt, started.trialStartedAt);
// Garbage from a file is ignored; a backup never carries paid access.
assert.equal(sanitizeAccess({ trialStartedAt: 'x', subscribed: true }), undefined);
assert.deepEqual(sanitizeAccess({ trialStartedAt: day(0).toISOString(), active: true }), { trialStartedAt: day(0).toISOString() });
assert.equal(sanitizeAccess(null), undefined);

// Stored encrypted, on this device only.
await saveAccess(seen);
assert.ok((await AsyncStorage.getItem(ACCESS_KEY))!.startsWith(ENCRYPTED_PREFIX));
assert.deepEqual(await loadAccess(), seen);
await AsyncStorage.setItem(ACCESS_KEY, 'sdenc1:broken');
assert.deepEqual(await loadAccess(), {}, 'unreadable record is ignored, never blocks');
await clearAccess();
assert.equal(await AsyncStorage.getItem(ACCESS_KEY), null);

console.log('access tests passed');
