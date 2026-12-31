import AsyncStorage from '@react-native-async-storage/async-storage';
import { COMMERCE } from '@/config/commerce';
import type { Purchase, SubscriptionOffer } from 'expo-iap';
import type { Entitlement } from '@/domain/access';
import type { EntitlementProvider } from '@/services/access';
import { getDataCipher } from '@/services/storage/dataCipher';

/**
 * The SameDay subscription through the App Store (StoreKit 2) and Google Play
 * Billing, via expo-iap. See docs/PROJECTBESLUITEN.md (V4, P3, P5).
 *
 * - No account, no SameDay server and no third-party purchase service: the
 *   status comes from the store on this device only. expo-iap's own cloud
 *   verification (IAPKit) is never called.
 * - The last known status is cached on this device, encrypted, so the app keeps
 *   working offline. The cache is NOT part of a backup: a backup never grants
 *   paid access (P3).
 * - Purchases are finished (and on Google acknowledged) on the device. Server
 *   verification for Google is an accepted risk (docs/ABONNEMENT-EN-WINKELS.md).
 * - While `COMMERCE.enabled` is false, or on the web, nothing here touches a store.
 */

/** Same product id in App Store Connect and Google Play (base plan `monthly`). */
export const SUBSCRIPTION_ID = 'sameday_monthly';

const CACHE_KEY = 'sameday:entitlement:v1';

type Iap = typeof import('expo-iap');
let iap: Iap | null = null;
let connected: Promise<boolean> | null = null;

/** COMMERCE.enabled is only true in native builds on the listed platforms. */
const storeAvailable = () => COMMERCE.enabled;

function load(): Iap | null {
  if (!storeAvailable()) return null;
  // Loaded lazily: the native module does not exist on the web or in Expo Go.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  if (!iap) iap = require('expo-iap') as Iap;
  return iap;
}

async function connect(): Promise<Iap | null> {
  const m = load();
  if (!m) return null;
  connected ??= m.initConnection().then(
    (ok) => ok !== false,
    () => {
      connected = null;
      return false;
    },
  );
  return (await connected) ? m : null;
}

async function readCache(): Promise<Entitlement | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const v = JSON.parse(await getDataCipher().decode(raw)) as Entitlement;
    return typeof v?.active === 'boolean' ? { active: v.active, expiresAt: typeof v.expiresAt === 'string' ? v.expiresAt : undefined } : null;
  } catch {
    return null;
  }
}

async function writeCache(e: Entitlement): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, await getDataCipher().encode(JSON.stringify(e)));
  } catch {
    // Only a copy for offline use: the store's own answer counts, also when it cannot be kept.
  }
}

/** Remove the cached status (part of "delete all data"). The store keeps the real status. */
export async function clearEntitlementCache(): Promise<void> {
  await AsyncStorage.removeItem(CACHE_KEY).catch(() => undefined);
}

/** Ask the store which subscription belongs to this Apple ID or Google account. */
async function fromStore(m: Iap): Promise<Entitlement> {
  const subs = await m.getActiveSubscriptions([SUBSCRIPTION_ID]);
  const sub = subs.find((s) => s.productId === SUBSCRIPTION_ID && s.isActive);
  if (!sub) return { active: false };
  const exp = sub.expirationDateIOS;
  return { active: true, expiresAt: typeof exp === 'number' && exp > 0 ? new Date(exp).toISOString() : undefined };
}

/** When the store last confirmed a purchase in this session (ms). */
let purchasedAt = -Infinity;

async function refresh(restore: boolean): Promise<Entitlement | null> {
  const m = await connect();
  if (!m) return storeAvailable() ? readCache() : null;
  try {
    if (restore) await m.restorePurchases();
    const e = await fromStore(m);
    // Right after a confirmed purchase the store's list can lag behind: keep what it confirmed.
    if (!e.active && Date.now() - purchasedAt < 60_000) return readCache();
    await writeCache(e);
    return e;
  } catch {
    // Offline or the store is unavailable: fall back to the last known status.
    return readCache();
  }
}

export const storeEntitlements: EntitlementProvider = {
  current: () => refresh(false),
  restore: () => refresh(true),
};

export interface SubscriptionOfferInfo {
  /** Localised price per period from the store, e.g. "€ 3,99". */
  displayPrice: string;
  /** Google Play needs the offer token of the base plan (or trial offer) to buy. */
  offerTokenAndroid?: string;
  /** False when this Apple ID already used the free trial: then the screen must not promise it. */
  trialAvailable: boolean;
}

/**
 * Google Play lists the plain plan and, only for whoever may still have it, the free-trial offer.
 * Take the trial when it is there; the price to show is always the one after the trial.
 */
export function pickPlayOffer(offers: readonly SubscriptionOffer[]): SubscriptionOfferInfo | null {
  const usable = offers.filter((o) => !!o.offerTokenAndroid);
  const phases = (o: SubscriptionOffer) => o.pricingPhasesAndroid?.pricingPhaseList ?? [];
  const isTrial = (o: SubscriptionOffer) => Number(phases(o)[0]?.priceAmountMicros ?? NaN) === 0;
  const offer = usable.find(isTrial) ?? usable[0];
  if (!offer) return null;
  return {
    displayPrice: phases(offer).at(-1)?.formattedPrice ?? offer.displayPrice,
    offerTokenAndroid: offer.offerTokenAndroid ?? undefined,
    trialAvailable: isTrial(offer),
  };
}

/** Whether the store still gives this Apple ID the free trial. Unknown counts as yes (the payment sheet decides). */
async function trialAvailable(m: Iap, groupId: string | null | undefined): Promise<boolean> {
  if (!groupId) return true;
  return m.isEligibleForIntroOfferIOS(groupId).catch(() => true);
}

/** Price and offer from the store, to show before the purchase (V5). Null when unavailable. */
export async function loadOffer(): Promise<SubscriptionOfferInfo | null> {
  const m = await connect();
  if (!m) return null;
  try {
    const products = (await m.fetchProducts({ skus: [SUBSCRIPTION_ID], type: 'subs' })) ?? [];
    const product = products.find((p) => p.id === SUBSCRIPTION_ID);
    if (!product) return null;
    if (process.env.EXPO_OS === 'android') {
      return pickPlayOffer('subscriptionOffers' in product ? (product.subscriptionOffers ?? []) : []);
    }
    const groupId = 'subscriptionGroupIdIOS' in product ? product.subscriptionGroupIdIOS : undefined;
    return { displayPrice: product.displayPrice, trialAvailable: await trialAvailable(m, groupId) };
  } catch {
    return null;
  }
}

/** True while the payment sheet of `purchaseSubscription` is open: only that function handles the result then. */
let buying = false;

/** Finish a confirmed purchase and remember it. False for an old, ended period that the store replays. */
async function settle(m: Iap, p: Purchase): Promise<boolean> {
  try {
    await m.finishTransaction({ purchase: p, isConsumable: false });
  } catch {
    // A failed finish replays on the next launch; the status below still counts.
  }
  const end = 'expirationDateIOS' in p ? p.expirationDateIOS : undefined;
  if (typeof end === 'number' && end > 0 && end <= Date.now()) return false;
  const e = await fromStore(m).catch(() => null);
  // The store just confirmed this purchase; its status list can lag behind for a moment.
  const paid: Entitlement = e?.active
    ? e
    : { active: true, expiresAt: typeof end === 'number' && end > 0 ? new Date(end).toISOString() : undefined };
  await writeCache(paid);
  purchasedAt = Date.now();
  return true;
}

export type PurchaseOutcome = 'subscribed' | 'cancelled' | 'pending' | 'failed';

/**
 * Start the store's own payment sheet. Nothing is charged unless the parent
 * confirms there (V5). Resolves once the store reports the result.
 */
export async function purchaseSubscription(offer: SubscriptionOfferInfo | null): Promise<PurchaseOutcome> {
  const m = await connect();
  if (!m) return 'failed';
  buying = true;
  return new Promise<PurchaseOutcome>((resolve) => {
    let done = false;
    let replayed = false;
    const finish = (r: PurchaseOutcome) => {
      if (done) return;
      done = true;
      buying = false;
      ok.remove();
      err.remove();
      resolve(r);
    };
    const ok = m.purchaseUpdatedListener(async (p) => {
      if (p.productId !== SUBSCRIPTION_ID) return;
      if (p.purchaseState === 'pending') return finish('pending');
      // An old, ended period that the store replays: not the purchase the parent is making now.
      if (!(await settle(m, p))) {
        replayed = true;
        return;
      }
      finish('subscribed');
    });
    const err = m.purchaseErrorListener((e) => {
      finish(String(e.code) === m.ErrorCode.UserCancelled ? 'cancelled' : String(e.code) === m.ErrorCode.DeferredPayment ? 'pending' : 'failed');
    });
    m.requestPurchase({
      type: 'subs',
      request: {
        apple: { sku: SUBSCRIPTION_ID },
        google: {
          skus: [SUBSCRIPTION_ID],
          subscriptionOffers: offer?.offerTokenAndroid ? [{ sku: SUBSCRIPTION_ID, offerToken: offer.offerTokenAndroid }] : [],
        },
      },
    })
      .then(async () => {
        // The sheet is done but only an old period came back (App Store): never leave the parent waiting.
        await new Promise((r) => setTimeout(r, 3000));
        if (done || !replayed) return;
        const e = await fromStore(m).catch(() => null);
        if (e?.active) await writeCache(e);
        finish(e?.active ? 'subscribed' : 'failed');
      })
      .catch(() => finish('failed'));
  });
}

/**
 * Open the store's own screen for an offer code (Apple) or promo code (Google). The code is
 * checked by the store only; the app never sees or judges it. True when the store confirmed a
 * subscription straight away; otherwise it arrives through `watchPurchases` or on return to the app.
 */
export async function redeemCode(): Promise<boolean> {
  const m = await connect();
  if (!m) throw new Error('store unavailable');
  const p = await m.openRedeemOfferCode();
  return !!p && p.productId === SUBSCRIPTION_ID && p.purchaseState === 'purchased' && settle(m, p);
}

/** Tell when the store confirms a subscription outside `purchaseSubscription`, such as a redeemed code. */
export function watchPurchases(onConfirmed: () => void): () => void {
  let stopped = false;
  let remove: (() => void) | undefined;
  void connect().then((m) => {
    if (!m || stopped) return;
    const sub = m.purchaseUpdatedListener(async (p) => {
      if (buying || p.productId !== SUBSCRIPTION_ID || p.purchaseState !== 'purchased') return;
      if ((await settle(m, p)) && !stopped) onConfirmed();
    });
    remove = () => sub.remove();
  });
  return () => {
    stopped = true;
    remove?.();
  };
}

/**
 * Purchases that still need finishing: after a crash during payment, or made outside the app
 * (a code redeemed in the store). Google refunds a purchase that is not acknowledged within three days.
 */
export async function finishPendingTransactions(): Promise<void> {
  if (buying) return;
  const m = await connect();
  if (!m) return;
  try {
    const purchases = await m.getAvailablePurchases();
    for (const p of purchases) {
      const acknowledged = 'isAcknowledgedAndroid' in p && p.isAcknowledgedAndroid === true;
      if (p.productId === SUBSCRIPTION_ID && p.purchaseState === 'purchased' && !acknowledged) {
        await m.finishTransaction({ purchase: p, isConsumable: false }).catch(() => undefined);
      }
    }
  } catch {
    // Nothing to do offline.
  }
}

/** Open the subscription settings of the App Store or Google Play (to cancel or change). */
export async function openManageSubscription(): Promise<void> {
  const m = await connect();
  if (!m) return;
  await m.deepLinkToSubscriptions({ skuAndroid: SUBSCRIPTION_ID, packageNameAndroid: 'app.sameday.mobile' }).catch(() => undefined);
}
