import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { CategorySettings } from '@/components/CategorySettings';
import { LanguageCountry } from '@/components/LanguageCountry';
import { LogoMark } from '@/components/Logo';
import { DevPanel } from '@/dev/DevPanel';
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
import { toggle, TRADITIONS } from '@/domain/options';
import { QuestionDays } from '@/components/QuestionDays';
import { clearFeedbackOutbox } from '@/services/feedback';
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
        <Card style={{ gap: spacing.xs, paddingVertical: spacing.md }}>
          <AppText variant="caption" color={colors.inkMuted}>
            {t('settings.categoriesBody')}
          </AppText>
          <CategorySettings />
        </Card>
      </FadeIn>

      {/* Language & country */}
      <FadeIn index={3} style={styles.section}>
        <SectionTitle>{t('settings.languageAndCountry')}</SectionTitle>
        <Card>
          <LanguageCountry />
        </Card>
      </FadeIn>

      {/* Frequency */}
      <FadeIn index={4} style={styles.section}>
        <SectionTitle>{t('settings.frequency')}</SectionTitle>
        <Card style={{ gap: spacing.md }}>
          <QuestionDays />
          <Divider />
          <View style={{ gap: spacing.xs }}>
            <AppText variant="bodyStrong">{t('settings.resurface')}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {t('settings.resurfaceBody')}
            </AppText>
            <ChipGroup>
              {(['halfYear', 'year'] as const).map((r) => (
                <Chip
                  key={r}
                  label={t(r === 'year' ? 'settings.resurfaceYear' : 'settings.resurfaceHalfYear')}
                  selected={(s.resurfaceAfter ?? 'year') === r}
                  onPress={() => actions.updateSettings({ resurfaceAfter: r })}
                />
              ))}
            </ChipGroup>
          </View>
          <Divider />
          <ListRow icon="bell" title={t('settings.reminder')} value={t('settings.reminderValue', { time: s.reminderTime })} />
        </Card>
      </FadeIn>

      {/* Culture */}
      <FadeIn index={5} style={styles.section}>
        <SectionTitle>{t('settings.culture')}</SectionTitle>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="caption" color={colors.inkMuted}>
            {s.categories.includes('holidays') ? t('settings.cultureBody') : t('settings.holidaysOff')}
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

      {/* Privacy */}
      <FadeIn index={6} style={styles.section}>
        <SectionTitle>{t('settings.privacy')}</SectionTitle>
        <Card tone="sage" style={styles.privacy}>
          <Icon name="lock" size={20} color={colors.sage} />
          <AppText variant="caption" color={colors.inkSoft} style={{ flex: 1 }}>
            {t('settings.privacyBody')}
          </AppText>
        </Card>
        <Card style={styles.feedbackCard}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong">{t('feedback.setting')}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {t('feedback.settingBody')}
            </AppText>
          </View>
          <Switch
            value={s.shareFeedback !== false}
            onValueChange={(v) => {
              actions.updateSettings({ shareFeedback: v });
              if (!v) void clearFeedbackOutbox();
            }}
            trackColor={{ false: colors.line, true: colors.sage }}
            thumbColor={colors.surface}
            ios_backgroundColor={colors.line}
            accessibilityLabel={t('feedback.setting')}
          />
        </Card>
      </FadeIn>

      <FadeIn index={7} style={{ gap: spacing.xs, marginTop: spacing.sm }}>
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
        <DevPanel />
        <View style={styles.signOff} accessible accessibilityLabel={`SameDay. ${t('common.slogan')}`}>
          <LogoMark size={36} />
          <AppText variant="caption" color={colors.inkMuted} align="center">
            {t('common.slogan')}
          </AppText>
        </View>
        <AppText variant="caption" color={colors.inkFaint} align="center">
          {t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
        </AppText>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  feedbackCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  signOff: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.xl },
  privacy: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', padding: spacing.lg },
});
