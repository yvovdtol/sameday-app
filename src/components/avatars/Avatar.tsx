import { memo } from 'react';
import { Text, View, type ViewStyle } from 'react-native';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import type { AvatarTone, FamilyMember } from '@/domain/types';
import { colors, fonts } from '@/theme/tokens';
import { avatarTone, isPictogramAvatar } from './library';

/** Soft background and strong (ring / letter) colour per avatar tone. */
export const AVATAR_COLORS: Record<AvatarTone, { soft: string; strong: string }> = {
  terracotta: { soft: colors.terracottaSoft, strong: colors.terracotta },
  ochre: { soft: colors.ochreSoft, strong: colors.ochre },
  sage: { soft: colors.sageSoft, strong: colors.sage },
  sky: { soft: colors.skySoft, strong: colors.sky },
  rose: { soft: colors.roseSoft, strong: colors.rose },
  plum: { soft: colors.plumSoft, strong: colors.plum },
};

export type AvatarMember = Pick<FamilyMember, 'avatar' | 'avatarTone' | 'firstName'>;

interface AvatarProps {
  member: AvatarMember;
  size?: number;
  /** A coloured ring, used for the member who is speaking and in previews. */
  ring?: boolean;
  style?: ViewStyle;
}

/**
 * A family member's personal avatar: their own SameDay pictogram (or the
 * first letter of their name) on a soft circle in their colour.
 * Decorative: the member's name is always shown or announced next to it.
 */
export const Avatar = memo(function Avatar({ member, size = 48, ring = false, style }: AvatarProps) {
  const tone = avatarTone(member);
  const palette = AVATAR_COLORS[tone];
  const initial = (member.firstName.trim()[0] ?? '·').toLocaleUpperCase();

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.soft,
          alignItems: 'center',
          justifyContent: 'center',
        },
        ring && { borderWidth: Math.max(2, size * 0.028), borderColor: palette.strong },
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {isPictogramAvatar(member.avatar) ? (
        <SameDayIcon
          name={member.avatar}
          size={size * 0.62}
          variant="duo"
          tone={tone}
          strokeWidth={size < 30 ? 1.9 : 1.6}
        />
      ) : (
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: fonts.display,
            fontSize: size * 0.46,
            lineHeight: size * 0.6,
            color: palette.strong,
            includeFontPadding: false,
          }}
        >
          {initial}
        </Text>
      )}
    </View>
  );
});
