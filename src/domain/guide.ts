import type { GuideState, GuideStep } from './types';

/**
 * The step-by-step explanation. Each part appears once, the first time the
 * family reaches the place it explains. Nothing here is ever stored as a
 * memory: the explanation only keeps which parts were shown.
 */
export const GUIDE_STEPS: GuideStep[] = ['today', 'speak', 'highlights', 'memories', 'lookBack'];

/** New families: everything still to come. */
export const NEW_GUIDE: GuideState = { seen: [] };

/** Families that used SameDay before the explanation existed never see it automatically. */
export const EXISTING_GUIDE: GuideState = { seen: [], off: true };

/** A look-back is "real" when the earlier answers are at least about half a year old. */
export const REAL_LOOK_BACK_DAYS = 150;

export function guideShows(guide: GuideState | undefined, step: GuideStep): boolean {
  if (!guide) return false;
  if (guide.pending === step) return true;
  return !guide.off && !guide.seen.includes(step);
}

/** Mark one part as shown (or skipped). */
export function guideDone(guide: GuideState | undefined, step: GuideStep): GuideState {
  const g = guide ?? NEW_GUIDE;
  const { pending, ...rest } = g;
  return {
    ...rest,
    seen: g.seen.includes(step) ? g.seen : [...g.seen, step],
    ...(pending && pending !== step ? { pending } : null),
  };
}

/** "Stop all explanations". */
export function guideStop(guide: GuideState | undefined): GuideState {
  return { seen: guide?.seen ?? [], off: true };
}

/** "Watch all explanations again". */
export function guideRestart(): GuideState {
  return { seen: [] };
}

/** Show one part again (from Settings), without touching the others. */
export function guideReplay(guide: GuideState | undefined, step: GuideStep): GuideState {
  return { ...(guide ?? EXISTING_GUIDE), pending: step };
}

/** Keep only well-formed values from stored data. */
export function cleanGuide(raw: unknown, onboarded: boolean): GuideState {
  if (!raw || typeof raw !== 'object') return onboarded ? EXISTING_GUIDE : NEW_GUIDE;
  const g = raw as Partial<GuideState>;
  const seen = Array.isArray(g.seen) ? [...new Set(g.seen.filter((x) => GUIDE_STEPS.includes(x)))] : [];
  return {
    seen,
    ...(g.off === true ? { off: true } : null),
    ...(g.pending && GUIDE_STEPS.includes(g.pending) ? { pending: g.pending } : null),
  };
}
