import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { QuestionFeedback } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { fadeIn } from '@/theme/motion';
import { colors, radii, spacing } from '@/theme/tokens';
import { Icon } from './ui/Icon';
import { AppText } from './ui/AppText';
import { PressableScale } from './ui/PressableScale';

/**
 * Optional thumbs up/down for a question. Tapping the chosen thumb again
 * removes the vote; tapping the other one changes it. `compact` shows only
 * the two small thumbs (for lists).
 */
export function QuestionFeedbackRow({ entryId, compact = false }: { entryId: string; compact?: boolean }) {
  const { data, t, actions } = useApp();
  const value = data.entries.find((e) => e.id === entryId)?.feedback;
  const set = (v: QuestionFeedback) => actions.setFeedback(entryId, value === v ? undefined : v);

  const thumb = (v: QuestionFeedback) => {
    const on = value === v;
    return (
      <PressableScale
        key={v}
        onPress={() => set(v)}
        hitSlop={6}
        style={[styles.thumb, compact && styles.thumbCompact, on && (v === 'up' ? styles.onUp : styles.onDown)]}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={t(v === 'up' ? 'feedback.up' : 'feedback.down')}
      >
        <Icon
          name={v === 'up' ? 'thumbUp' : 'thumbDown'}
          size={compact ? 16 : 18}
          color={on ? colors.ink : colors.inkFaint}
          variant={on ? 'duo' : 'line'}
        />
      </PressableScale>
    );
  };

  if (compact) return <View style={styles.row}>{(['up', 'down'] as const).map(thumb)}</View>;

  return (
    <View style={styles.block}>
      <View style={styles.row}>
        <AppText variant="caption" color={colors.inkMuted}>
          {t('feedback.prompt')}
        </AppText>
        {(['up', 'down'] as const).map(thumb)}
      </View>
      {value ? (
        <Animated.View entering={fadeIn()}>
          <AppText variant="caption" color={colors.inkFaint} align="center">
            {t('feedback.thanks')}
          </AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { alignItems: 'center', gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  thumb: { width: 36, height: 36, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center' },
  thumbCompact: { width: 30, height: 30 },
  onUp: { backgroundColor: colors.sageSoft },
  onDown: { backgroundColor: colors.roseSoft },
});
