import { router } from 'expo-router';
import { View } from 'react-native';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { LOCALES } from '@/i18n';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { AppText } from './ui/AppText';
import { Chip, ChipGroup, Divider, ListRow } from './ui/primitives';

/**
 * Language and country, chosen separately: the language drives the app and
 * the questions, the country drives holidays and date formats.
 */
export function LanguageCountry() {
  const { data, t, actions } = useApp();
  const s = data.settings;
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="overline" color={colors.inkMuted}>
          {t('settings.language')}
        </AppText>
        <ChipGroup>
          {LOCALES.map((l) => (
            <Chip
              key={l.code}
              label={l.nativeName}
              selected={s.locale === l.code}
              onPress={() => actions.updateSettings({ locale: l.code })}
            />
          ))}
        </ChipGroup>
        <AppText variant="caption" color={colors.inkMuted}>
          {t('settings.languageBody')}
        </AppText>
      </View>
      <Divider />
      <ListRow
        leading={<SameDayIcon name={s.country === 'INT' ? 'globe' : 'pin'} size={22} variant="duo" />}
        title={t('settings.country')}
        value={t.dynamic(`countries.${s.country}`)}
        onPress={() => router.push('/country')}
      />
    </View>
  );
}
