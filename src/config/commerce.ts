/**
 * Revenue model switch (docs/PROJECTBESLUITEN.md, V1–V7).
 *
 * `enabled: false`: the beta. Everything is free, no trial is started, no
 * store is contacted and no purchase library is included. Switching this on
 * needs the owner's explicit consent, the commercial terms, store products
 * and a purchase library first.
 */
export const COMMERCE = {
  enabled: false,
  /** Free trial with the full app, counted from the first use after launch. */
  trialDays: 14,
} as const;
