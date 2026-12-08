import { router } from 'expo-router';
import { View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button, Card, Chip, ChipGroup, Screen } from '@/components/ui';
import { FREQUENCIES, REGIONS, toggle, TRADITIONS } from '@/domain/options';
import type { Locale } from '@/domain/types';
import { SUPPORTED_LOCALES } from '@/i18n';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/** Onboarding step 3: culture, holidays, rhythm & language. */
export default function PreferencesStep() {
  const { data, t, actions } = useApp();
  const s = data.settings;

  return (
    <Screen
      footer={
        <Button
          label={t('onboarding.finish')}
          icon="arrowRight"
          onPress={() => {
            actions.completeOnboarding();
            if (router.canDismiss()) router.dismissAll();
            router.replace('/today');
          }}
        />
      }
    >
      <StepHeader step={3} total={3} />
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('onboarding.preferencesTitle')}</AppText>
        <AppText color={colors.inkSoft}>{t('onboarding.preferencesBody')}</AppText>
      </FadeIn>

      <FadeIn index={1}>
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
          <AppText variant="overline" color={colors.inkMuted} style={{ marginTop: spacing.xs }}>
            {t('settings.region')}
          </AppText>
          <ChipGroup>
            {REGIONS.map((r) => (
              <Chip key={r} label={t(`regions.${r}`)} selected={s.region === r} onPress={() => actions.updateSettings({ region: r })} />
            ))}
          </ChipGroup>
        </Card>
      </FadeIn>

      <FadeIn index={2}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('onboarding.frequencyTitle')}
          </AppText>
          <ChipGroup>
            {FREQUENCIES.map((f) => (
              <Chip key={f} label={t(`frequency.${f}`)} selected={s.frequency === f} onPress={() => actions.updateSettings({ frequency: f })} />
            ))}
          </ChipGroup>
          <AppText variant="overline" color={colors.inkMuted} style={{ marginTop: spacing.xs }}>
            {t('settings.language')}
          </AppText>
          <View>
            <ChipGroup>
              {SUPPORTED_LOCALES.map((l: Locale) => (
                <Chip key={l} label={t(`languages.${l}`)} selected={s.locale === l} onPress={() => actions.updateSettings({ locale: l })} />
              ))}
            </ChipGroup>
          </View>
        </Card>
      </FadeIn>
    </Screen>
  );
}
