import { useEffect, useRef, useState } from 'react';
import {
  Easing,
  FadeIn as RFadeIn,
  LinearTransition,
  FadeOut as RFadeOut,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { plainNumber } from '@/theme/animatedValue';

/**
 * SameDay motion: calm and quiet, with a few small moments of play. Mostly
 * fades of about 300–400 ms with a natural ease; content rises a few pixels
 * as it appears; a card turns over for a new question; a heart gives a short
 * bump. No springs or big zooms. Every animation respects the device's
 * "Reduce motion" setting.
 */
export const motion = {
  /** A fade in. */
  enter: 360,
  /** A fade out (slightly quicker, so swaps feel light). */
  exit: 180,
  /** Total of a crossfade between two states (out + in ≈ 480 ms). */
  swapOut: 200,
  swapIn: 280,
  /** Delay between items that appear together. */
  stagger: 50,
  /** Natural ease-in-out (like iOS' standard curve, a little softer). */
  easing: Easing.bezier(0.33, 0, 0.2, 1),
} as const;

/** Reanimated entering animation: a plain fade, optional delay. */
export const fadeIn = (delay = 0) =>
  RFadeIn.duration(motion.enter).delay(delay).easing(motion.easing).reduceMotion(ReduceMotion.System);

/**
 * A fade while rising 8 px into place, once on mount, after `delay` ms.
 * Built from plain animated styles so it behaves the same on every platform.
 */
export function useRiseIn(delay = 0) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) p.set(withDelay(delay, withTiming(1, { duration: motion.enter + 60, easing: motion.easing })));
  }, [reduce, delay, p]);
  return useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ translateY: (1 - p.get()) * 8 }] }));
}

/** Reanimated layout transition: things that move or resize glide there. */
export const glide = () => LinearTransition.duration(280).easing(motion.easing).reduceMotion(ReduceMotion.System);

/** Reanimated exiting animation: a plain fade. */
export const fadeOut = () => RFadeOut.duration(motion.exit).easing(motion.easing).reduceMotion(ReduceMotion.System);

export { useReducedMotion };

/**
 * Crossfade between values without remounting anything: when `value`
 * changes, the content fades out, the shown value swaps, and it fades back
 * in. Layout never jumps because the same views stay mounted. With "Reduce
 * motion" on, the value simply swaps.
 *
 * Returns the value to render and an animated opacity style.
 */
export function useCrossfade<T>(value: T, isSame: (a: T, b: T) => boolean = Object.is) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const opacity = useSharedValue(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    // With "Reduce motion" the value is shown directly (see below); and if the
    // value came back to what is on screen, just settle at full opacity.
    if (reduce || isSame(value, shown)) {
      opacity.set(reduce ? 1 : withTiming(1, { duration: motion.swapIn, easing: motion.easing }));
      return;
    }
    opacity.set(withTiming(0, { duration: motion.swapOut, easing: motion.easing }));
    timer.current = setTimeout(() => {
      setShown(value);
      opacity.set(withTiming(1, { duration: motion.swapIn, easing: motion.easing }));
    }, motion.swapOut);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return { shown: reduce ? value : shown, style };
}

/** Smoothly follow a number (e.g. a progress bar), or jump with "Reduce motion". */
export function useSmoothValue(target: number) {
  const reduce = useReducedMotion();
  const value = useSharedValue(target);
  useEffect(() => {
    value.set(reduce ? target : withTiming(target, { duration: motion.enter, easing: motion.easing }));
  }, [target, reduce, value]);
  return value;
}

/**
 * Turn a card over when `value` changes. The card turns to its edge,
 * the content swaps, and it turns back. With "Reduce motion" the value swaps.
 */
export function useFlip<T>(value: T, isSame: (a: T, b: T) => boolean = Object.is) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const turn = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const half = 260;

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (reduce || isSame(value, shown)) {
      turn.set(0);
      return;
    }
    turn.set(withTiming(90, { duration: half, easing: Easing.in(Easing.quad) }));
    timer.current = setTimeout(() => {
      setShown(value);
      turn.set(-90);
      turn.set(withTiming(0, { duration: half + 80, easing: Easing.out(Easing.quad) }));
    }, half);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const style = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${plainNumber(turn.get())}deg` }],
  }));
  return { shown: reduce ? value : shown, style };
}

/** Count from 0 up to `target` once, calmly. */
export function useCountUp(target: number, duration = 900, delay = 0) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setN(target);
      return;
    }
    let raf = 0;
    let start = 0;
    const startTimer = setTimeout(() => {
      const step = (t: number) => {
        if (!start) start = t;
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setN(Math.round(eased * target));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(startTimer);
      cancelAnimationFrame(raf);
    };
  }, [target, duration, delay, reduce]);
  return n;
}

/**
 * A short, soft bump (scale 1 → 1.15 → 1) whenever `trigger` becomes true
 * after the first render, e.g. when a heart is switched on.
 */
export function useBump(trigger: boolean) {
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (trigger && !reduce) {
      scale.set(
        withSequence(
          withTiming(1.15, { duration: 140, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 260, easing: motion.easing }),
        ),
      );
    }
  }, [trigger, reduce, scale]);
  return useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
}

/**
 * Appear by growing gently from 85 % with a fade, ending with a tiny
 * overshoot. For a single moment of completion, such as the check mark.
 */
export function usePop(delay = 0) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => p.set(withTiming(1, { duration: 520, easing: Easing.out(Easing.back(1.15)) })), delay);
    return () => clearTimeout(t);
  }, [reduce, delay, p]);
  return useAnimatedStyle(() => ({
    opacity: Math.min(1, p.get() * 1.6),
    transform: [{ scale: 0.85 + 0.15 * p.get() }],
  }));
}
