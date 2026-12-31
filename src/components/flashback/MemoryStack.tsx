import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Avatar } from '@/components/avatars/Avatar';
import { HeartTrail, SparkleCluster } from '@/components/icons/Doodles';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import type { FamilyMember } from '@/domain/types';
import { usePop } from '@/theme/motion';
import { colors, radii, shadows, spacing } from '@/theme/tokens';

/**
 * Three little memory cards, laid on the table one by one, each signed by
 * someone of the family. Nothing on them can be read yet: that is the surprise.
 */
export function MemoryStack({ members }: { members: FamilyMember[] }) {
  const three = [0, 1, 2].map((i) => members[i % members.length]);
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SparkleCluster scale={1.1} style={styles.sparkles} />
      <Note member={three[0]} color={colors.skySoft} delay={150} style={{ left: 0, top: 34, transform: [{ rotate: '-9deg' }] }} signLeft />
      <Note member={three[1]} color={colors.ochreSoft} delay={420} style={{ right: 0, top: 26, transform: [{ rotate: '8deg' }] }} />
      <Note member={three[2]} color={colors.surface} delay={690} style={{ left: 74, top: 10, transform: [{ rotate: '-1.5deg' }] }} lifted />
      <HeartTrail scale={0.8} style={styles.trail} />
    </View>
  );
}

function Note({
  member,
  color,
  delay,
  style,
  lifted,
  signLeft,
}: {
  member: FamilyMember;
  color: string;
  delay: number;
  style: { left?: number; right?: number; top: number; transform: { rotate: string }[] };
  lifted?: boolean;
  /** Sign on the left, where the card in front does not cover it. */
  signLeft?: boolean;
}) {
  const pop = usePop(delay);
  return (
    <View style={[styles.place, style]}>
      <Animated.View style={[styles.note, { backgroundColor: color }, lifted ? shadows.lifted : shadows.soft, pop]}>
        <SameDayIcon name="quote" size={24} variant="duo" />
        <View style={[styles.line, { width: '86%' }]} />
        <View style={[styles.line, { width: '58%' }]} />
        <Avatar member={member} size={34} style={signLeft ? { ...styles.avatar, right: undefined, left: 12 } : styles.avatar} ring />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 280, height: 210, alignSelf: 'center' },
  sparkles: { position: 'absolute', right: 6, top: -14 },
  trail: { position: 'absolute', bottom: 0, left: 92 },
  place: { position: 'absolute' },
  note: { width: 132, height: 148, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm },
  line: { height: 6, borderRadius: 3, backgroundColor: colors.lineStrong, opacity: 0.7 },
  avatar: { position: 'absolute', right: 12, bottom: 12 },
});
