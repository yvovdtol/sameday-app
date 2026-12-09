import { StyleSheet, View } from 'react-native';
import { FREQUENCIES, FREQUENCY_DAYS, frequencyFor, WEEK_DAYS } from '@/domain/options';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing } from '@/theme/tokens';
import { AppText } from './ui/AppText';
import { Chip, ChipGroup } from './ui/primitives';
import { PressableScale } from './ui/PressableScale';

/** Short weekday name for 0 = Sunday … 6 = Saturday (2024-01-07 was a Sunday). */
function dayName(day: number, locale: string, style: 'short' | 'long') {
  return new Intl.DateTimeFormat(locale, { weekday: style }).format(new Date(2024, 0, 7 + day));
}

/**
 * Which days have a question: quick choices on top, the actual week days
 * underneath. A quick choice simply fills in the days; toggling a single day
 * turns it into a custom week. At least one day stays selected.
 */
export function QuestionDays() {
  const { data, t, locale, actions } = useApp();
  const days = data.settings.days;
  const current = frequencyFor(days);

  const setDays = (next: number[]) => {
    if (next.length === 0) return;
    actions.updateSettings({ days: [...next].sort(), frequency: frequencyFor(next) });
  };

  return (
    <View style={{ gap: spacing.md }}>
      <ChipGroup>
        {FREQUENCIES.map((f) => (
          <Chip key={f} label={t(`frequency.${f}`)} selected={current === f} onPress={() => setDays(FREQUENCY_DAYS[f])} />
        ))}
      </ChipGroup>
      <View style={styles.week}>
        {WEEK_DAYS.map((d) => {
          const on = days.includes(d);
          return (
            <PressableScale
              key={d}
              onPress={() => setDays(on ? days.filter((x) => x !== d) : [...days, d])}
              style={[styles.day, on && styles.dayOn]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={dayName(d, locale, 'long')}
            >
              <AppText variant="label" color={on ? colors.onAccent : colors.inkMuted}>
                {dayName(d, locale, 'short').replace('.', '').slice(0, 2)}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
      <AppText variant="caption" color={colors.inkMuted}>
        {t('settings.daysHint', { count: days.length })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  day: {
    flex: 1,
    maxWidth: 44,
    aspectRatio: 1,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  dayOn: { backgroundColor: colors.terracotta },
});
