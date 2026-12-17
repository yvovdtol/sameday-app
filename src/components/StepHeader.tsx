import { Pressable, StyleSheet, View } from 'react-native';
import { useT } from '@/state/AppProvider';
import { useGuide } from '@/state/guide';
import { colors, spacing } from '@/theme/tokens';
import { AppText, IconButton, Progress } from './ui';
import { goBack } from '@/utils/navigation';

/**
 * Back button + "Step x of y" + progress bar for the first steps. While the
 * explanation is on, "Skip explanation" turns it off (setting up the family
 * itself stays needed).
 */
export function StepHeader({ step, total }: { step: number; total: number }) {
  const t = useT();
  const guide = useGuide();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack('/')} />
        <AppText variant="label" color={colors.inkMuted} style={styles.step}>
          {t('onboarding.step', { current: step, total })}
        </AppText>
        <View style={styles.side}>
          {guide.on ? (
            <Pressable onPress={guide.stop} hitSlop={8} accessibilityRole="button">
              <AppText variant="caption" color={colors.inkMuted} align="right" numberOfLines={2}>
                {t('guide.skipIntro')}
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
      <Progress value={step / total} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  step: { flexShrink: 0 },
  side: { flex: 1, maxWidth: 140, alignItems: 'flex-end', minHeight: 44, justifyContent: 'center' },
});
