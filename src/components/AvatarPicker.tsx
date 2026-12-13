import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { AvatarId, AvatarTone } from '@/domain/types';
import { useT } from '@/state/AppProvider';
import { colors, radii, spacing } from '@/theme/tokens';
import { Avatar, AVATAR_COLORS } from './avatars/Avatar';
import {
  AVATAR_GROUP_NAMES,
  AVATAR_GROUPS,
  AVATAR_TONES,
  avatarTone,
  groupOf,
  INITIAL_AVATAR,
  type AvatarGroup,
} from './avatars/library';
import { AppText } from './ui/AppText';
import { Chip } from './ui/primitives';
import { PressableScale } from './ui/PressableScale';

interface AvatarPickerProps {
  firstName: string;
  avatar: AvatarId;
  tone?: AvatarTone;
  onChange: (avatar: AvatarId, tone?: AvatarTone) => void;
  /** Avatars already used by other family members (shown dimmed, still selectable). */
  taken?: AvatarId[];
}

/**
 * Choose a personal avatar: a pictogram from one of the groups, or just the
 * first letter of the name, plus a soft colour.
 */
export function AvatarPicker({ firstName, avatar, tone, onChange, taken = [] }: AvatarPickerProps) {
  const t = useT();
  const [group, setGroup] = useState<AvatarGroup>(() => groupOf(avatar));
  const name = firstName.trim() || '·';
  const currentTone = avatarTone({ avatar, avatarTone: tone });
  const options: AvatarId[] = [INITIAL_AVATAR, ...AVATAR_GROUPS[group]];

  return (
    <View style={{ gap: spacing.md }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.groups}
        style={styles.groupScroller}
      >
        {AVATAR_GROUP_NAMES.map((g) => (
          <Chip key={g} label={t(`avatarGroups.${g}`)} selected={g === group} onPress={() => setGroup(g)} />
        ))}
      </ScrollView>

      <View style={styles.grid} accessibilityRole="radiogroup">
        {options.map((id) => {
          const selected = id === avatar;
          const label = id === INITIAL_AVATAR ? t('member.initialOnly') : t(`avatarNames.${id}` as 'avatarNames.cat');
          return (
            <PressableScale
              key={id}
              onPress={() => onChange(id, tone)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              style={[
                styles.cell,
                selected && { borderColor: AVATAR_COLORS[currentTone].strong, backgroundColor: colors.surface },
                // Letters are personal, so 'initial' is never "taken".
                !selected && id !== INITIAL_AVATAR && taken.includes(id) && { opacity: 0.45 },
              ]}
            >
              <Avatar member={{ avatar: id, avatarTone: tone, firstName: name }} size={46} />
            </PressableScale>
          );
        })}
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="overline" color={colors.inkMuted}>
          {t('member.color')}
        </AppText>
        <View style={styles.tones} accessibilityRole="radiogroup">
          {AVATAR_TONES.map((c) => {
            const selected = c === currentTone;
            return (
              <PressableScale
                key={c}
                onPress={() => onChange(avatar, c)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={t(`tones.${c}`)}
                style={[styles.swatchRing, selected && { borderColor: AVATAR_COLORS[c].strong }]}
              >
                <View style={[styles.swatch, { backgroundColor: AVATAR_COLORS[c].soft }]}>
                  <View style={[styles.swatchDot, { backgroundColor: AVATAR_COLORS[c].strong }]} />
                </View>
              </PressableScale>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  groupScroller: { marginHorizontal: -spacing.xl },
  groups: { gap: spacing.xs, paddingHorizontal: spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '18.4%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tones: { flexDirection: 'row', justifyContent: 'space-between' },
  swatchRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  swatchDot: { width: 12, height: 12, borderRadius: 6 },
});
