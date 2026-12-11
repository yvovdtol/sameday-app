import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts, radii, shadows } from '@/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'secondary' | 'ghost' | 'soft';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

const PALETTE: Record<Variant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.ink, fg: colors.onAccent },
  secondary: { bg: colors.surface, fg: colors.ink, border: colors.line },
  soft: { bg: colors.terracottaSoft, fg: colors.ink },
  ghost: { bg: 'transparent', fg: colors.inkSoft },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'right',
  disabled,
  small,
  style,
  accessibilityHint,
}: ButtonProps) {
  const p = PALETTE[variant];
  const iconEl = icon ? <Icon name={icon} size={small ? 16 : 18} color={p.fg} strokeWidth={2} /> : null;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={[
        styles.base,
        small && styles.small,
        { backgroundColor: p.bg },
        p.border ? { borderWidth: 1, borderColor: p.border } : null,
        variant === 'primary' && shadows.soft,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.row}>
        {iconPosition === 'left' && iconEl}
        <AppText
          variant="bodyStrong"
          color={p.fg}
          style={[styles.label, small && { fontSize: 14 }]}
          numberOfLines={1}
        >
          {label}
        </AppText>
        {iconPosition === 'right' && iconEl}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    borderRadius: radii.pill,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { minHeight: 40, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontFamily: fonts.bodySemiBold },
  disabled: { opacity: 0.4 },
});
