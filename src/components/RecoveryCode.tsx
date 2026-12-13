import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { formatRecoveryCode } from '@/domain/backup';
import { colors, fonts, radii, spacing } from '@/theme/tokens';

/** The recovery code in five groups of five, large and easy to copy by hand. */
export function RecoveryCode({ code, label }: { code: string; label: string }) {
  const groups = formatRecoveryCode(code).split('-');
  return (
    <View style={styles.box} accessible accessibilityLabel={`${label}: ${groups.join(', ')}`}>
      {groups.map((g, i) => (
        <AppText key={i} selectable style={styles.group}>
          {g}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.line,
  },
  group: { fontFamily: fonts.bodySemiBold, fontSize: 20, letterSpacing: 2, color: colors.ink },
});
