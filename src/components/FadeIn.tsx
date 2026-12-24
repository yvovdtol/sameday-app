import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { motion, useRiseIn } from '@/theme/motion';

/**
 * Calm entrance used across screens: a fade while rising a few pixels, with
 * a short stagger. Skipped automatically when "Reduce motion" is on.
 */
export function FadeIn({
  children,
  index = 0,
  style,
}: {
  children: ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const rise = useRiseIn(index * motion.stagger);
  return (
    <Animated.View style={[style, rise]}>
      {children}
    </Animated.View>
  );
}
