import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { fadeIn, motion } from '@/theme/motion';

/**
 * Calm entrance used across screens: opacity only (no sliding), with a short
 * stagger. Skipped automatically when "Reduce motion" is on.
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
  return (
    <Animated.View entering={fadeIn(index * motion.stagger)} style={style}>
      {children}
    </Animated.View>
  );
}
