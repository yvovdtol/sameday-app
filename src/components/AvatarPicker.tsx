import { StyleSheet, View } from 'react-native';
import type { AvatarKind } from '@/domain/types';
import { useT } from '@/state/AppProvider';
import { colors, radii } from '@/theme/tokens';
import { Avatar, AVATAR_KINDS, avatarColor } from './avatars/Avatar';
import { AppText } from './ui/AppText';
import { PressableScale } from './ui/PressableScale';

interface AvatarPickerProps {
  value: AvatarKind;
  onChange: (kind: AvatarKind) => void;
  /** Avatars already used by other family members (shown dimmed, still selectable). */
  taken?: AvatarKind[];
}

export function AvatarPicker({ value, onChange, taken = [] }: AvatarPickerProps) {
  const t = useT();
  return (
    <View style={styles.grid}>
      {AVATAR_KINDS.map((kind) => {
        const selected = kind === value;
        return (
          <PressableScale
            key={kind}
            onPress={() => onChange(kind)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={t(`avatars.${kind}`)}
            style={[
              styles.cell,
              selected && { borderColor: avatarColor(kind), backgroundColor: colors.surface },
              !selected && taken.includes(kind) && { opacity: 0.45 },
            ]}
          >
            <Avatar kind={kind} size={52} />
            <AppText
              variant="caption"
              color={selected ? colors.ink : colors.inkMuted}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 12 }}
            >
              {t(`avatars.${kind}`)}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  cell: {
    width: '23.5%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
});
