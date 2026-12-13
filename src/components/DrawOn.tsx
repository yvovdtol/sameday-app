import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { motion } from '@/theme/motion';

/** PROEF: reveal a doodle from left to right, as if it is being drawn. */
export function DrawOn({ children, width, delay = 300, duration = 1200 }: { children: ReactNode; width: number; delay?: number; duration?: number }) {
  const reduce = useReducedMotion();
  const w = useSharedValue(reduce ? width : 0);
  useEffect(() => {
    if (!reduce) w.set(withDelay(delay, withTiming(width, { duration, easing: motion.easing })));
  }, [reduce, width, delay, duration, w]);
  const style = useAnimatedStyle(() => ({ width: w.get() }));
  return (
    <Animated.View style={[{ overflow: 'hidden' }, style]}>
      <View style={{ width }}>{children}</View>
    </Animated.View>
  );
}
