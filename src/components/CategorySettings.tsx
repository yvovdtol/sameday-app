import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { fadeIn } from '@/theme/motion';
import { CATEGORY_ICONS } from '@/components/icons/semantic';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { CATEGORIES, toggle } from '@/domain/options';
import { ageBand, exampleQuestions, youngestAge } from '@/domain/questionEngine';
import type { QuestionCategory } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing } from '@/theme/tokens';
import { AppText } from './ui/AppText';
import { Divider } from './ui/primitives';
import { PressableScale } from './ui/PressableScale';

/**
 * Question categories as a calm, expandable list: each category has a short
 * description, its own switch and (when opened) example questions phrased for
 * the youngest at the table. Switching a category off really removes it from
 * the daily question selection (see questionForDay).
 */
export function CategorySettings() {
  const { data, t, locale, actions } = useApp();
  const s = data.settings;
  const [open, setOpen] = useState<QuestionCategory | null>(null);
  const [warning, setWarning] = useState(false);
  const youngest = youngestAge(data.family);
  const showAgeNote = s.ageAdaptive && ageBand(youngest) === 'young';

  const setEnabled = (c: QuestionCategory, on: boolean) => {
    const next = on ? [...new Set([...s.categories, c])] : toggle(s.categories, c);
    // Keep at least one regular category so there is always a question.
    if (!next.some((x) => x !== 'holidays')) {
      setWarning(true);
      return;
    }
    setWarning(false);
    actions.updateSettings({ categories: CATEGORIES.filter((x) => next.includes(x)) });
  };

  return (
    <View>
      {CATEGORIES.map((c, i) => {
        const enabled = s.categories.includes(c);
        const expanded = open === c;
        const name = t(`categories.${c}`);
        return (
          <View key={c}>
            {i > 0 ? <Divider inset={48} /> : null}
            <View style={styles.row}>
              <PressableScale
                onPress={() => setOpen(expanded ? null : c)}
                scaleTo={0.99}
                style={styles.rowMain}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityLabel={`${name}. ${t(`categoryInfo.${c}`)}`}
                accessibilityHint={t('settings.examples')}
              >
                <View style={[styles.iconWrap, !enabled && { opacity: 0.45 }]}>
                  <SameDayIcon name={CATEGORY_ICONS[c]} size={26} variant="duo" />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="bodyStrong" color={enabled ? colors.ink : colors.inkMuted}>
                    {name}
                  </AppText>
                  <AppText variant="caption" color={colors.inkMuted} numberOfLines={expanded ? undefined : 1}>
                    {t(`categoryInfo.${c}`)}
                  </AppText>
                </View>
                <SameDayIcon name={expanded ? 'chevronUp' : 'chevronDown'} size={18} color={colors.inkFaint} />
              </PressableScale>
              <Switch
                value={enabled}
                onValueChange={(v) => setEnabled(c, v)}
                trackColor={{ false: colors.line, true: colors.sage }}
                thumbColor={colors.surface}
                ios_backgroundColor={colors.line}
                accessibilityLabel={name}
              />
            </View>

            {expanded ? (
              <Animated.View entering={fadeIn()} style={styles.examples}>
                <AppText variant="overline" color={colors.inkMuted}>
                  {t('settings.examples')}
                </AppText>
                {exampleQuestions(c, data.family, s, locale).map((q) => (
                  <View key={q} style={styles.example}>
                    <View style={styles.bullet} />
                    <AppText variant="quote" color={enabled ? colors.inkSoft : colors.inkMuted} style={{ flex: 1, fontSize: 15, lineHeight: 22 }}>
                      {q}
                    </AppText>
                  </View>
                ))}
                {showAgeNote && c !== 'holidays' ? (
                  <AppText variant="caption" color={colors.inkFaint}>
                    {t('settings.examplesForAge', { age: youngest })}
                  </AppText>
                ) : null}
                {c === 'holidays' && !enabled ? (
                  <AppText variant="caption" color={colors.inkMuted}>
                    {t('settings.holidaysOff')}
                  </AppText>
                ) : null}
              </Animated.View>
            ) : null}
          </View>
        );
      })}
      {warning ? (
        <AppText variant="caption" color={colors.danger} style={{ marginTop: spacing.xs }} accessibilityRole="alert">
          {t('settings.keepOneCategory')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  iconWrap: { width: 36, alignItems: 'center' },
  examples: {
    marginLeft: 48,
    marginBottom: spacing.sm,
    padding: spacing.md,
    gap: spacing.xs,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  example: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start' },
  bullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta, marginTop: 9 },
});
