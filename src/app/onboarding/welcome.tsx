import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Breathe } from '@/components/Breathe';
import { FadeIn } from '@/components/FadeIn';
import { HeartTrail, SunCorner } from '@/components/icons/Doodles';
import { LogoMark } from '@/components/Logo';
import { AppText, Button, Card, IconButton, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { useGuide } from '@/state/guide';
import { colors, spacing } from '@/theme/tokens';
import { goBack } from '@/utils/navigation';

/**
 * The first explanation, right after accepting the terms: why SameDay
 * exists, before how it works. Also opened again from Settings (`replay`).
 */
export default function WelcomeGuide() {
  const { t } = useApp();
  const guide = useGuide();
  const replay = useLocalSearchParams<{ replay?: string }>().replay === '1';

  return (
    <Screen
      footer={
        <FadeIn index={5} style={{ gap: spacing.sm }}>
          <Button
            label={replay ? t('common.continue') : t('guide.welcomeStart')}
            icon="arrowRight"
            onPress={() => router.push(replay ? '/onboarding/later?replay=1' : '/onboarding')}
          />
          {replay ? null : (
            <Pressable
              onPress={() => {
                guide.stop();
                router.push('/onboarding');
              }}
              hitSlop={8}
              accessibilityRole="button"
              style={{ alignSelf: 'center' }}
            >
              <AppText variant="label" color={colors.inkMuted} align="center">
                {t('guide.welcomeSkip')}
              </AppText>
            </Pressable>
          )}
        </FadeIn>
      }
    >
      <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack(replay ? '/settings' : '/')} />
      <View style={styles.hero}>
        <FadeIn index={1} style={styles.sun}>
          <SunCorner scale={0.7} />
        </FadeIn>
        <FadeIn index={0}>
          <Breathe>
            <LogoMark size={96} />
          </Breathe>
        </FadeIn>
        <FadeIn index={2} style={styles.trail}>
          <HeartTrail scale={0.8} />
        </FadeIn>
      </View>
      <FadeIn index={3}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="overline" color={colors.terracotta}>
            {t('guide.welcomeOver')}
          </AppText>
          <AppText variant="title" accessibilityRole="header">
            {t('guide.welcomeTitle')}
          </AppText>
          <AppText color={colors.inkSoft}>{t('guide.welcomeWhy')}</AppText>
          <AppText color={colors.inkSoft}>{t('guide.welcomeHow')}</AppText>
          {replay ? null : (
            <AppText variant="caption" color={colors.inkMuted}>
              {t('guide.welcomeSteps')}
            </AppText>
          )}
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.lg, minHeight: 150 },
  sun: { position: 'absolute', top: 0, left: spacing.md },
  trail: { position: 'absolute', bottom: 0, right: spacing.md },
});
