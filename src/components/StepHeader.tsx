import { StyleSheet, View } from 'react-native';
import { useT } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { AppText, IconButton, Progress } from './ui';
import { goBack } from '@/utils/navigation';

/** Back button + "Step x of y" + progress bar for multi-step flows. */
export function StepHeader({ step, total }: { step: number; total: number }) {
  const t = useT();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack('/')} />
        <AppText variant="label" color={colors.inkMuted}>
          {t('onboarding.step', { current: step, total })}
        </AppText>
        <View style={{ width: 44 }} />
      </View>
      <Progress value={step / total} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
