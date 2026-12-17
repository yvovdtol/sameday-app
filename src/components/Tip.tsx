import { StyleSheet, View } from 'react-native';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme/tokens';

/** A short, friendly explanation inside a step (part of the step-by-step explanation). */
export function Tip({ children }: { children: string }) {
  return (
    <View style={styles.tip}>
      <SameDayIcon name="idea" size={26} variant="duo" />
      <AppText color={colors.ink} style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tip: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.ochreSoft,
    borderRadius: radii.md,
    padding: spacing.md,
  },
});
