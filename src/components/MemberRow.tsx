import { StyleSheet, View } from 'react-native';
import type { FamilyMember } from '@/domain/types';
import { useT } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { ageLabel, childAge, memberGroup } from '@/domain/age';
import { Avatar } from './avatars/Avatar';
import { AppText } from './ui/AppText';
import { Icon } from './ui/Icon';
import { PressableScale } from './ui/PressableScale';

export function MemberRow({ member, onPress }: { member: FamilyMember; onPress?: () => void }) {
  const t = useT();
  const age = ageLabel(t, childAge(member), memberGroup(member) === 'teen' ? 'teen' : undefined);
  const role = t(member.role === 'parent' ? 'member.parent' : 'member.child');
  const content = (
    <>
      <Avatar member={member} size={48} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{member.firstName}</AppText>
        <AppText variant="caption" color={colors.inkMuted}>
          {age ? `${age.charAt(0).toLocaleUpperCase()}${age.slice(1)} · ${role}` : role}
        </AppText>
      </View>
      {onPress ? <Icon name="chevronRight" size={18} color={colors.inkFaint} /> : null}
    </>
  );
  return onPress ? (
    <PressableScale onPress={onPress} scaleTo={0.985} style={styles.row} accessibilityLabel={member.firstName}>
      {content}
    </PressableScale>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

/** Overlapping avatars, e.g. "who's at the table". */
export function AvatarStack({ members, size = 34 }: { members: FamilyMember[]; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {members.map((m, i) => (
        <View
          key={m.id}
          style={{ marginLeft: i === 0 ? 0 : -size * 0.28, borderRadius: size, borderWidth: 2, borderColor: colors.surface }}
        >
          <Avatar member={m} size={size} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
});
