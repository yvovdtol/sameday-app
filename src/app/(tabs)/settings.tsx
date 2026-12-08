import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { CATEGORY_ICONS } from '@/components/icons/semantic';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { MemberRow } from '@/components/MemberRow';
import {
  AppText,
  Button,
  Card,
  Chip,
  ChipGroup,
  Divider,
  Icon,
  ListRow,
  Screen,
  SectionTitle,
  TextField,
  ToggleRow,
} from '@/components/ui';
import { CATEGORIES, FREQUENCIES, REGIONS, toggle, TRADITIONS } from '@/domain/options';
import { SUPPORTED_LOCALES } from '@/i18n';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/** 8. Settings – ages, question categories, language, frequency and culture. */
export default function SettingsScreen() {
  const { data, t, actions } = useApp();
  const s = data.settings;
  const family = data.family!;
  const [familyName, setFamilyName] = useState(family.name);

  const confirm = (message: string, onOk: () => void) => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(message) ?? true) onOk();
      return;
    }
    Alert.alert(t('settings.resetAll'), message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.continue'), style: 'destructive', onPress: onOk },
    ]);
  };

  return (
    <Screen>
      <FadeIn index={0}>
        <AppText variant="title">{t('settings.title')}</AppText>
      </FadeIn>

      {/* Family & ages */}
      <FadeIn index={1} style={styles.section}>
        <SectionTitle>{t('settings.family')}</SectionTitle>
        <Card style={{ gap: spacing.md }}>
          <TextField
            label={t('settings.familyName')}
            value={familyName}
            onChangeText={setFamilyName}
            onEndEditing={() => familyName.trim() && actions.setFamilyName(familyName.trim())}
            onBlur={() => familyName.trim() && actions.setFamilyName(familyName.trim())}
            autoCapitalize="words"
            maxLength={60}
          />
          <AppText variant="overline" color={colors.inkMuted} style={{ marginTop: spacing.xs }}>
            {t('settings.ages')}
          </AppText>
          <View>
            {family.members.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <Divider inset={64} /> : null}
                <MemberRow member={m} onPress={() => router.push({ pathname: '/member', params: { id: m.id } })} />
              </View>
            ))}
          </View>
          <Button
            small
            variant="secondary"
            icon="plus"
            iconPosition="left"
            label={t('onboarding.addMember')}
            onPress={() => router.push('/member')}
          />
          <Divider />
          <ToggleRow
            title={t('settings.ageAdaptive')}
            body={t('settings.ageAdaptiveBody')}
            value={s.ageAdaptive}
            onValueChange={(v) => actions.updateSettings({ ageAdaptive: v })}
          />
        </Card>
      </FadeIn>

      {/* Categories */}
      <FadeIn index={2} style={styles.section}>
        <SectionTitle>{t('settings.categories')}</SectionTitle>
        <Card>
          <ChipGroup>
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                label={t(`categories.${c}`)}
                leading={<SameDayIcon name={CATEGORY_ICONS[c]} size={20} variant="duo" color={s.categories.includes(c) ? colors.onAccent : colors.ink} />}
                selected={s.categories.includes(c)}
                onPress={() => {
                  const next = toggle(s.categories, c);
                  // Keep at least one regular category so there is always a question.
                  if (next.some((x) => x !== 'holidays')) actions.updateSettings({ categories: next });
                }}
              />
            ))}
          </ChipGroup>
        </Card>
      </FadeIn>

      {/* Language */}
      <FadeIn index={3} style={styles.section}>
        <SectionTitle>{t('settings.language')}</SectionTitle>
        <Card>
          <ChipGroup>
            {SUPPORTED_LOCALES.map((l) => (
              <Chip
                key={l}
                label={t(`languages.${l}`)}
                selected={s.locale === l}
                onPress={() => actions.updateSettings({ locale: l })}
                leading={<Icon name="globe" size={16} color={s.locale === l ? colors.onAccent : colors.inkMuted} />}
              />
            ))}
          </ChipGroup>
        </Card>
      </FadeIn>

      {/* Frequency */}
      <FadeIn index={4} style={styles.section}>
        <SectionTitle>{t('settings.frequency')}</SectionTitle>
        <Card style={{ gap: spacing.md }}>
          <ChipGroup>
            {FREQUENCIES.map((f) => (
              <Chip
                key={f}
                label={t(`frequency.${f}`)}
                selected={s.frequency === f}
                onPress={() => actions.updateSettings({ frequency: f })}
              />
            ))}
          </ChipGroup>
          <Divider />
          <ListRow icon="bell" title={t('settings.reminder')} value={t('settings.reminderValue', { time: s.reminderTime })} />
        </Card>
      </FadeIn>

      {/* Culture */}
      <FadeIn index={5} style={styles.section}>
        <SectionTitle>{t('settings.culture')}</SectionTitle>
        <Card style={{ gap: spacing.md }}>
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

      {/* Privacy */}
      <FadeIn index={6} style={styles.section}>
        <SectionTitle>{t('settings.privacy')}</SectionTitle>
        <Card tone="sage" style={styles.privacy}>
          <Icon name="lock" size={20} color={colors.sage} />
          <AppText variant="caption" color={colors.inkSoft} style={{ flex: 1 }}>
            {t('settings.privacyBody')}
          </AppText>
        </Card>
      </FadeIn>

      {/* Brand */}
      <FadeIn index={7} style={styles.section}>
        <SectionTitle>{t('settings.brand')}</SectionTitle>
        <Card style={{ paddingVertical: spacing.xs }}>
          <ListRow
            leading={<SameDayIcon name="sparkles" size={26} variant="duo" />}
            title={t('settings.icons')}
            onPress={() => router.push('/icons')}
          />
        </Card>
      </FadeIn>

      <FadeIn index={8} style={{ gap: spacing.xs, marginTop: spacing.sm }}>
        <Button
          variant="secondary"
          label={t('settings.resetDemo')}
          onPress={() =>
            confirm(t('settings.resetConfirm'), () => {
              actions.loadDemo();
              router.replace('/today');
            })
          }
        />
        <Button
          variant="ghost"
          label={t('settings.resetAll')}
          onPress={() =>
            confirm(t('settings.resetConfirm'), () => {
              actions.resetAll();
              router.replace('/');
            })
          }
        />
        <AppText variant="caption" color={colors.inkFaint} align="center" style={{ marginTop: spacing.sm }}>
          {t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
        </AppText>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  privacy: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', padding: spacing.lg },
});
