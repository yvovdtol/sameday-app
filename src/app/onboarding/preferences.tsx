import { router } from 'expo-router';
import { FadeIn } from '@/components/FadeIn';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button, Card, Chip, ChipGroup, Screen } from '@/components/ui';
import { LanguageCountry } from '@/components/LanguageCountry';
import { toggle, TRADITIONS } from '@/domain/options';
import { useApp } from '@/state/AppProvider';
import { useGuide } from '@/state/guide';
import { colors, spacing } from '@/theme/tokens';

/** Onboarding step 3: language, country and holidays (suggested from the phone). */
export default function PreferencesStep() {
  const { data, t, actions } = useApp();
  const s = data.settings;
  const guide = useGuide();

  return (
    <Screen
      footer={
        <Button
          label={guide.on ? t('common.continue') : t('onboarding.finish')}
          icon="arrowRight"
          onPress={() => {
            // With the explanation on, "The best comes later" follows first.
            if (guide.on) return router.push('/onboarding/later');
            actions.completeOnboarding();
            if (router.canDismiss()) router.dismissAll();
            router.replace('/today');
          }}
        />
      }
    >
      <StepHeader step={3} total={guide.on ? 4 : 3} />
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('onboarding.preferencesTitle')}</AppText>
        <AppText color={colors.inkSoft}>{guide.on ? t('guide.preferencesLead') : t('onboarding.preferencesBody')}</AppText>
      </FadeIn>

      <FadeIn index={1} style={{ gap: spacing.xs }}>
        <Card>
          <LanguageCountry />
        </Card>
        <AppText variant="caption" color={colors.inkFaint} style={{ paddingHorizontal: spacing.xs }}>
          {t('onboarding.suggested')}
        </AppText>
      </FadeIn>

      <FadeIn index={2}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('settings.culture')}
          </AppText>
          <ChipGroup>
            {TRADITIONS.map((tr) => (
              <Chip
                key={tr}
                label={t(`traditions.${tr}`)}
                selected={s.traditions.includes(tr)}
                onPress={() => actions.updateSettings({ traditions: toggle(s.traditions, tr) })}
              />
            ))}
          </ChipGroup>
        </Card>
      </FadeIn>

    </Screen>
  );
}
