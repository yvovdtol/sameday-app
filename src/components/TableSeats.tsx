import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Avatar } from '@/components/avatars/Avatar';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import type { FamilyMember } from '@/domain/types';
import { rgba } from '@/theme/animatedValue';
import { motion } from '@/theme/motion';
import { colors } from '@/theme/tokens';

/**
 * The family around a round table, like the logo. Whoever's turn it
 * is sits a little forward with a warm ring; the rest wait calmly.
 */
export function TableSeats({
  members,
  activeId,
  doneIds = [],
  size = 240,
}: {
  members: FamilyMember[];
  activeId?: string | null;
  doneIds?: string[];
  size?: number;
}) {
  const seat = 46;
  const table = size * 0.46;
  const radius = (size - seat) / 2;
  const centre = size / 2;
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={centre} cy={centre} r={table / 2 + 10} stroke={colors.sage} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="10 8" fill="none" />
        <Circle cx={centre} cy={centre} r={table / 2} fill={colors.ochreSoft} />
      </Svg>
      <View style={[styles.centre, { left: centre - 14, top: centre - 14 }]}>
        <SameDayIcon name="heart" size={28} variant="duo" />
      </View>
      {members.map((m, i) => {
        // Start at the top and go round clockwise.
        const angle = -Math.PI / 2 + (i / members.length) * Math.PI * 2;
        const x = centre + Math.cos(angle) * radius - seat / 2;
        const y = centre + Math.sin(angle) * radius - seat / 2;
        return (
          <Seat
            key={m.id}
            member={m}
            size={seat}
            x={x}
            y={y}
            active={m.id === activeId}
            dim={!!activeId && m.id !== activeId}
            done={doneIds.includes(m.id)}
          />
        );
      })}
    </View>
  );
}

function Seat({
  member,
  size,
  x,
  y,
  active,
  dim,
  done,
}: {
  member: FamilyMember;
  size: number;
  x: number;
  y: number;
  active: boolean;
  dim: boolean;
  done: boolean;
}) {
  const reduce = useReducedMotion();
  const on = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    on.set(reduce ? (active ? 1 : 0) : withTiming(active ? 1 : 0, { duration: motion.enter + 120, easing: motion.easing }));
  }, [active, reduce, on]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + on.get() * 0.1 }],
    opacity: dim ? 0.7 + on.get() * 0.3 : 1,
    borderColor: rgba(196, 122, 90, on.get()),
  }));
  return (
    <Animated.View style={[styles.seat, { left: x - 4, top: y - 4, width: size + 8, height: size + 8 }, style]}>
      <Avatar member={member} size={size} />
      {done ? (
        <View style={styles.done}>
          <SameDayIcon name="check" size={12} variant="line" />
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  centre: { position: 'absolute', width: 28, height: 28 },
  seat: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
