import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { FadeIn } from '@/components/FadeIn';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button, Card, Icon, IconButton, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { motion } from '@/theme/motion';
import { colors, radii, spacing } from '@/theme/tokens';
import { formatDate } from '@/utils/date';
import { goBack } from '@/utils/navigation';
import { listNames } from '@/utils/names';

/**
 * Onboarding step 4: why the look-back is the heart of SameDay, with a
 * clearly fictional example. The example is plain text on screen: it is
 * never stored, never mixed with the family's memories and never counted.
 */
export default function LaterStep() {
  const { data, t, actions, dateLocale } = useApp();
  const replay = useLocalSearchParams<{ replay?: string }>().replay === '1';
  const members = data.family?.members.filter((m) => !m.archived) ?? [];
  const others = members.filter((m) => m.role !== 'parent').map((m) => m.firstName);
  const name = t('guide.exampleName');
  const monthYear = (iso: string) => formatDate(iso, dateLocale, { month: 'long', year: 'numeric' });

  const finish = () => {
    if (replay) return goBack('/settings');
    actions.completeOnboarding();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/today');
  };

  return (
    <Screen footer={<Button label={replay ? t('guide.lovely') : t('onboarding.finish')} icon="arrowRight" onPress={finish} />}>
      {replay ? (
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack('/settings')} />
      ) : (
        <StepHeader step={4} total={4} />
      )}
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('guide.laterTitle')}</AppText>
        <AppText color={colors.inkSoft}>{t('guide.laterLead')}</AppText>
      </FadeIn>

      <FadeIn index={1}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="question">{t('guide.exampleQuestion')}</AppText>
          {/* Then and now, one below the other, so every language fits on every screen. */}
          <View style={styles.pair}>
            <Slide from={-10} delay={350} style={[styles.answer, { backgroundColor: colors.ochreSoft }]}>
              <View style={styles.who}>
                <AppText variant="label">{t('guide.exampleWho', { name, age: 7 })}</AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {monthYear('2027-03-15')}
                </AppText>
              </View>
              <AppText variant="quote">“{t('guide.exampleThen')}”</AppText>
            </Slide>
            <View style={styles.arrow}>
              <Icon name="chevronDown" size={18} color={colors.terracotta} />
            </View>
            <Slide from={10} delay={850} style={[styles.answer, { backgroundColor: colors.sageSoft }]}>
              <View style={styles.who}>
                <AppText variant="label">{t('guide.exampleWho', { name, age: 8 })}</AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {monthYear('2028-03-15')}
                </AppText>
              </View>
              <AppText variant="quote">“{t('guide.exampleNow')}”</AppText>
            </Slide>
          </View>
          <View style={styles.badge}>
            <AppText variant="caption" color={colors.inkMuted}>
              {t('guide.exampleLabel')}
            </AppText>
          </View>
        </Card>
      </FadeIn>

      <FadeIn index={2}>
        <AppText color={colors.inkSoft} align="center">
          {others.length
            ? t('guide.laterYours', { names: listNames(others, t('guide.and')) })
            : t('guide.laterYoursAll')}
        </AppText>
      </FadeIn>
    </Screen>
  );
}

/** A card that slides a few pixels into place, once. */
function Slide({ from, delay, style, children }: { from: number; delay: number; style: object; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) p.set(withDelay(delay, withTiming(1, { duration: 1000, easing: motion.easing })));
  }, [reduce, delay, p]);
  const anim = useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ translateX: (1 - p.get()) * from }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  pair: { gap: spacing.xxs },
  answer: { borderRadius: radii.md, padding: spacing.md, gap: 4 },
  who: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: spacing.sm },
  arrow: { alignItems: 'center' },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
});
