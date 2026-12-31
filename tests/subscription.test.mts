import assert from 'node:assert/strict';

// The purchase flow against a fake App Store (expo-iap is loaded lazily, so it can be replaced here).
process.env.EXPO_PUBLIC_COMMERCE = '1';
process.env.EXPO_OS = 'ios';
const ID = 'sameday_monthly';
const HOUR = 3_600_000;
let onUpdate: (p: unknown) => void = () => undefined;
let onError: (e: unknown) => void = () => undefined;
let buy: () => void = () => undefined;
let active: unknown[] = [];
let offline = false;
let redeemed: unknown = null;
let available: unknown[] = [];
let eligible = true;
const finished: unknown[] = [];
const store = {
  ErrorCode: { UserCancelled: 'user-cancelled', DeferredPayment: 'deferred-payment' },
  initConnection: async () => true,
  getActiveSubscriptions: async () => { if (offline) throw new Error('offline'); return active; },
  fetchProducts: async () => [{ id: ID, displayPrice: '$3.99', subscriptionGroupIdIOS: '1' }],
  isEligibleForIntroOfferIOS: async () => eligible,
  finishTransaction: async ({ purchase }: { purchase: unknown }) => { finished.push(purchase); },
  restorePurchases: async () => undefined,
  purchaseUpdatedListener: (f: typeof onUpdate) => { onUpdate = f; return { remove: () => undefined }; },
  purchaseErrorListener: (f: typeof onError) => { onError = f; return { remove: () => undefined }; },
  requestPurchase: async () => { buy(); },
  openRedeemOfferCode: async () => redeemed,
  getAvailablePurchases: async () => available,
};
(globalThis as Record<string, unknown>).require = () => store;
const { finishPendingTransactions, loadOffer, pickPlayOffer, purchaseSubscription, redeemCode, storeEntitlements, watchPurchases } = await import('@/services/store/subscription');
const purchase = (end: number) => ({ productId: ID, purchaseState: 'purchased', expirationDateIOS: end });

// The free trial is only promised to whoever still gets it.
assert.deepEqual([(await loadOffer())?.trialAvailable, (await loadOffer())?.displayPrice], [true, '$3.99']);
eligible = false;
assert.equal((await loadOffer())?.trialAvailable, false);

assert.deepEqual(await storeEntitlements.current(), { active: false });

buy = () => onError({ code: 'user-cancelled' });
assert.equal(await purchaseSubscription(null), 'cancelled');
buy = () => onError({ code: 'deferred-payment' });
assert.equal(await purchaseSubscription(null), 'pending');

// An ended period that the store replays first is not the answer; the new purchase is.
// The store's list still lags behind (active is empty), yet the family has access.
const end = Date.now() + 14 * 24 * HOUR;
buy = () => { onUpdate(purchase(Date.now() - HOUR)); setTimeout(() => onUpdate(purchase(end)), 20); };
assert.equal(await purchaseSubscription(null), 'subscribed');
assert.equal(finished.length, 2, 'both transactions are finished');
const paid = { active: true, expiresAt: new Date(end).toISOString() };
assert.deepEqual(await storeEntitlements.current(), paid);

// Only an old period comes back and nothing follows: the button does not stay busy.
buy = () => onUpdate(purchase(Date.now() - HOUR));
assert.equal(await purchaseSubscription(null), 'failed');

// Offline: the last known status stays.
offline = true;
assert.deepEqual(await storeEntitlements.current(), paid);

// Back online and long after the purchase, the store decides again (expired or refunded).
offline = false;
const realNow = Date.now;
Date.now = () => realNow() + HOUR;
assert.deepEqual(await storeEntitlements.current(), { active: false });
Date.now = realNow;
active = [{ productId: ID, isActive: true, expirationDateIOS: end }];
assert.deepEqual(await storeEntitlements.restore(), paid);

// A code: the store's own screen gives the purchase at once, or later through the listener.
const twoMonths = Date.now() + 61 * 24 * HOUR;
assert.equal(await redeemCode(), false, 'closed without a code');
redeemed = purchase(twoMonths);
active = [];
assert.equal(await redeemCode(), true);
assert.deepEqual(await storeEntitlements.current(), { active: true, expiresAt: new Date(twoMonths).toISOString() });
let confirmed = 0;
const stop = watchPurchases(() => { confirmed += 1; });
await new Promise((r) => setTimeout(r, 0));
onUpdate(purchase(twoMonths));
onUpdate(purchase(Date.now() - HOUR));
onUpdate({ productId: ID, purchaseState: 'pending' });
await new Promise((r) => setTimeout(r, 20));
assert.equal(confirmed, 1, 'only a confirmed, current period counts');
stop();

// Bought in the store itself: finished once, and not again when Google already has the acknowledgement.
finished.length = 0;
available = [{ ...purchase(0), isAcknowledgedAndroid: false }, { ...purchase(0), isAcknowledgedAndroid: true }];
await finishPendingTransactions();
assert.equal(finished.length, 1);

// Google Play: the trial offer wins from the plain plan, and the price shown is the one after the trial.
const phase = (priceAmountMicros: string, formattedPrice: string) => ({ priceAmountMicros, formattedPrice });
const playOffer = (token: string, ...list: object[]) => ({ offerTokenAndroid: token, displayPrice: 'x', pricingPhasesAndroid: { pricingPhaseList: list } });
const plan = playOffer('plan', phase('3990000', '€ 3,99'));
const withTrial = playOffer('trial', phase('0', 'Gratis'), phase('3990000', '€ 3,99'));
const pick = (...o: object[]) => pickPlayOffer(o as Parameters<typeof pickPlayOffer>[0]);
assert.deepEqual(pick(plan, withTrial), { displayPrice: '€ 3,99', offerTokenAndroid: 'trial', trialAvailable: true });
assert.deepEqual(pick(plan), { displayPrice: '€ 3,99', offerTokenAndroid: 'plan', trialAvailable: false }, 'trial already used');
assert.equal(pick(), null);
console.log('subscription tests passed');
