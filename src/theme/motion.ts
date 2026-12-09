import { useEffect, useRef, useState } from 'react';
import {
  Easing,
  FadeIn as RFadeIn,
  FadeOut as RFadeOut,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

/**
 * SameDay motion: calm and quiet. Only opacity fades and crossfades of about
 * 300–400 ms with a natural ease; no slides, springs, bounces or zooms.
 * Every animation respects the device's "Reduce motion" setting.
 */
export const motion = {
  /** A fade in. */
  enter: 360,
  /** A fade out (slightly quicker, so swaps feel light). */
  exit: 180,
  /** Total of a crossfade between two states (out + in ≈ 380 ms). */
  swapOut: 160,
  swapIn: 220,
  /** Delay between items that appear together. */
  stagger: 50,
  /** Natural ease-in-out (like iOS' standard curve, a little softer). */
  easing: Easing.bezier(0.33, 0, 0.2, 1),
} as const;

/** Reanimated entering animation: a plain fade, optional delay. */
export const fadeIn = (delay = 0) =>
  RFadeIn.duration(motion.enter).delay(delay).easing(motion.easing).reduceMotion(ReduceMotion.System);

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
