/**
 * Revenue model switch (docs/PROJECTBESLUITEN.md, V1–V7).
 *
 * The subscription is switched on per build with EXPO_PUBLIC_COMMERCE=1
 * (eas.json profile `production`), and only on the platforms listed below.
 * Everywhere else (the web, Expo Go, beta builds, the closed Google Play test:
 * profile `playtest`) the app stays free: no store is contacted, nothing recorded.
 *
 * Trial (owner's decision 19-12-2026): the free trial of the store itself, an
 * introductory offer of 14 days on the subscription. The app therefore has no
 * trial of its own (`trialDays: 0`); the old in-app trial logic stays in
 * src/domain/access.ts for a possible later switch.
 */
const platforms = ['ios', 'android'] as const;

export const COMMERCE = {
  enabled: process.env.EXPO_PUBLIC_COMMERCE === '1' && (platforms as readonly string[]).includes(process.env.EXPO_OS ?? ''),
  /** Days of the app's own trial before a subscription; 0: the store's free trial is used instead. */
  trialDays: 0,
  /** Length of the store's free trial, as set in App Store Connect; shown in texts only. */
  storeTrialDays: 14,
  /** Price as decided by the owner; the store's localised price is shown when available. */
  priceFallback: '€ 3,99',
} as const;
