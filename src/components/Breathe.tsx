import { useEffect, type ReactNode } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { motion } from '@/theme/motion';

/** A very slow, small "breath" (3.5 % over five seconds). Still with "Reduce motion". */
export function Breathe({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    p.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 2500, easing: motion.easing }),
          withTiming(0, { duration: 2500, easing: motion.easing }),
        ),
        -1,
      ),
    );
  }, [reduce, p]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + p.get() * 0.035 }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
