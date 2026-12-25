import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { AppText, Card, IconButton, Screen } from '@/components/ui';
import type { TranslationKey } from '@/i18n';
import { legalVars, PRIVACY_SECTIONS, TERMS_SECTIONS } from '@/config/legal';
import { LINKS } from '@/config/links';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { goBack } from '@/utils/navigation';


/**
 * Draft privacy statement and terms. Both are clearly marked as not yet
 * legally reviewed; they describe only what the app does today.
 */
export default function LegalScreen() {
  const { doc } = useLocalSearchParams<{ doc?: string }>();
  const { t } = useApp();
  const terms = doc === 'terms';
  const sections = terms ? TERMS_SECTIONS : PRIVACY_SECTIONS;
  const vars = legalVars(LINKS.contactEmail);
  return (
    <Screen padTop={false} contentStyle={{ paddingTop: spacing.xl }}>
      <View style={styles.header}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {t(terms ? 'settings.terms' : 'settings.privacyStatement')}
        </AppText>
        <IconButton icon="close" label={t('common.close')} onPress={() => goBack()} />
      </View>
      <FadeIn index={0}>
        <Card tone="accent" style={{ gap: spacing.xs }}>
          <AppText variant="overline" color={colors.inkSoft}>
            {t('settings.legalNote')}
          </AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            {t(terms ? 'legal.termsIntro' : 'legal.privacyIntro')}
          </AppText>
        </Card>
      </FadeIn>
      {sections.map((s, i) => (
        <FadeIn key={s} index={Math.min(i + 1, 6)} style={{ gap: spacing.xs }}>
          <AppText variant="bodyStrong">{t(`legal.${s}Title` as TranslationKey)}</AppText>
          <AppText color={colors.inkSoft}>{t(`legal.${s}Body` as TranslationKey, vars)}</AppText>
        </FadeIn>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
