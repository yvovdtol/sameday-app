import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { AppText, Divider, IconButton, TextField } from '@/components/ui';
import { PressableScale } from '@/components/ui/PressableScale';
import { COUNTRY_CODES, countryInfo } from '@/content/countries';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Strip accents so "turkiye" finds "Türkiye" and "belgie" finds "België". */
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Country picker (modal): searchable, sorted in the app language. */
export default function CountryPicker() {
  const { data, t, locale, actions } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const current = data.settings.country;

  const countries = useMemo(() => {
    const named = COUNTRY_CODES.filter((c) => c !== 'INT').map((code) => ({ code, name: t.dynamic(`countries.${code}`) }));
    named.sort((a, b) => a.name.localeCompare(b.name, locale));
    const all = [{ code: 'INT', name: t('countries.INT') }, ...named];
    const q = fold(query.trim());
    return q ? all.filter((c) => fold(c.name).includes(q) || c.code.toLowerCase() === q) : all;
  }, [t, locale, query]);

  const choose = (code: string) => {
    const traditionsBefore = data.settings.traditions;
    // Suggest the new country's traditions without removing the family's own choices.
    const traditions = [...new Set([...traditionsBefore, ...countryInfo(code).traditions])];
    actions.updateSettings({ country: code, traditions });
    router.back();
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <AppText variant="heading">{t('settings.country')}</AppText>
        <IconButton icon="close" label={t('common.close')} onPress={() => router.back()} />
      </View>
      <View style={{ paddingHorizontal: spacing.xl, gap: spacing.sm }}>
        <AppText variant="caption" color={colors.inkMuted}>
          {t('settings.countryBody')}
        </AppText>
        <TextField
          placeholder={t('settings.searchCountry')}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
          accessibilityLabel={t('settings.searchCountry')}
        />
      </View>
      <FlatList
        data={countries}
        keyExtractor={(c) => c.code}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xxl }}
        ItemSeparatorComponent={() => <Divider />}
        ListEmptyComponent={
          <AppText color={colors.inkMuted} style={{ paddingVertical: spacing.lg }}>
            {t('settings.noCountry')}
          </AppText>
        }
        renderItem={({ item }) => {
          const selected = item.code === current;
          return (
            <PressableScale
              onPress={() => choose(item.code)}
              scaleTo={0.985}
              style={styles.row}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={item.name}
            >
              <SameDayIcon name={item.code === 'INT' ? 'globe' : 'pin'} size={20} color={selected ? colors.terracotta : colors.inkMuted} />
              <AppText variant={selected ? 'bodyStrong' : 'body'} style={{ flex: 1 }}>
                {item.name}
              </AppText>
              {selected ? <SameDayIcon name="check" size={20} color={colors.terracotta} /> : null}
            </PressableScale>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14 },
});
