import Constants from 'expo-constants';
import { openStoreReview, storeReviewUrl } from '@/services/review';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, StyleSheet, Switch, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { CategorySettings } from '@/components/CategorySettings';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { ReminderSettings } from '@/components/ReminderSettings';
import { BackupSettings } from '@/components/BackupSettings';
import { GuideSettings } from '@/components/GuideSettings';
import { Avatar } from '@/components/avatars/Avatar';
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
  TextField,
  ToggleRow,
} from '@/components/ui';
import { activeMembers, archivedMembers } from '@/domain/family';
import { flashbackSwitched } from '@/domain/flashback';
import { CATEGORIES, toggle, TRADITIONS } from '@/domain/options';
import { QuestionDays } from '@/components/QuestionDays';
import { testProfileAvailable } from '@/services/profile';
import { clearFeedbackOutbox } from '@/services/feedback';
import { cloudAvailable } from '@/services/cloud';
import { LINKS } from '@/config/links';
import { devWarn } from '@/utils/log';
import { useApp } from '@/state/AppProvider';
import { useExport } from '@/state/useExport';
import { colors, spacing } from '@/theme/tokens';
import { formatTime } from '@/utils/date';
import { COMMERCE } from '@/config/commerce';

/** 8. Settings – ages, question categories, language, frequency and culture. */
export default function SettingsScreen() {
  const { data, t, actions, dateLocale, profile, access } = useApp();
  const s = data.settings;
  const family = data.family!;
  const [familyName, setFamilyName] = useState(family.name);
  const { exportAs, failed: exportFailed } = useExport();
  const active = activeMembers(family);
  const archived = archivedMembers(family);

  /** Opens the family's own mail app; the address is also shown, for phones without one. */
  const mailUs = async () => {
    const subject = `SameDay ${Constants.expoConfig?.version ?? ''} (${Platform.OS})`;
    try {
      await Linking.openURL(`mailto:${LINKS.contactEmail}?subject=${encodeURIComponent(subject)}`);
    } catch (err) {
      devWarn('No mail app', err);
    }
  };

  const confirm = (message: string, onOk: () => void, title = t('settings.resetAll'), okLabel = t('common.continue')) => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(`${title}\n\n${message}`) ?? true) onOk();
      return;
    }
    Alert.alert(title, message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: okLabel, style: 'destructive', onPress: onOk },
    ]);
  };

  return (
    <Screen>
      <FadeIn index={0}>
        <AppText variant="title">{t('settings.title')}</AppText>
      </FadeIn>

      {/* Family & ages */}
      <FadeIn index={1}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection
            icon="family"
            title={t('settings.family')}
            summary={t('settings.membersSummary', { count: active.length })}
            initiallyOpen
          >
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
              {active.map((m, i) => (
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
            {archived.length > 0 ? (
              <View style={{ gap: spacing.xs, marginTop: spacing.sm }}>
                <AppText variant="overline" color={colors.inkMuted}>
                  {t('settings.archived')}
                </AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {t('settings.archivedBody')}
                </AppText>
                {archived.map((m) => (
                  <View key={m.id} style={styles.archivedRow}>
                    <View style={{ opacity: 0.6 }}>
                      <Avatar member={m} size={36} />
                    </View>
                    <AppText style={{ flex: 1, minWidth: 80 }} color={colors.inkSoft}>
                      {m.firstName}
                    </AppText>
                    <Button
                      small
                      variant="secondary"
                      label={t('settings.restore')}
                      accessibilityHint={t('settings.restoreLabel', { name: m.firstName })}
                      onPress={() => actions.restoreMember(m.id)}
                    />
                    <Button
                      small
                      variant="secondary"
                      label={t('settings.deleteMember')}
                      accessibilityHint={t('settings.deleteMemberTitle', { name: m.firstName })}
                      onPress={() =>
                        confirm(
                          t('settings.deleteMemberBody', { name: m.firstName }),
                          () => actions.deleteMemberForever(m.id),
                          t('settings.deleteMemberTitle', { name: m.firstName }),
                          t('settings.deleteMember'),
                        )
                      }
                    />
                  </View>
                ))}
              </View>
            ) : null}
            <Divider />
            <ToggleRow
              title={t('settings.ageAdaptive')}
              body={t('settings.ageAdaptiveBody')}
              value={s.ageAdaptive}
              onValueChange={(v) => actions.updateSettings({ ageAdaptive: v })}
            />
            <Divider />
            <ListRow
              icon="calendarHeart"
              title={t('specialDays.title')}
              value={data.specialDays.length ? String(data.specialDays.length) : undefined}
              onPress={() => router.push('/special-days')}
            />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Frequency & reminder */}
      <FadeIn index={2}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection
            icon="bell"
            title={t('settings.frequency')}
            summary={`${t('settings.daysHint', { count: s.days.length })} ${
              s.notifications ? t('settings.reminderValue', { time: formatTime(s.reminderTime, dateLocale) }) : ''
            }`.trim()}
          >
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
            <ToggleRow
              title={t('flashback.setting')}
              body={t('flashback.settingBody')}
              value={!s.flashback?.off}
              onValueChange={(v) => actions.updateSettings({ flashback: flashbackSwitched(s.flashback, v) })}
            />
            <Divider />
            <ReminderSettings />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Categories */}
      <FadeIn index={3}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection
            icon="chat"
            title={t('settings.categories')}
            summary={t('settings.categoriesSummary', { count: s.categories.length, total: CATEGORIES.length })}
          >
            <AppText variant="caption" color={colors.inkMuted}>
              {t('settings.categoriesBody')}
            </AppText>
            <CategorySettings />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Language & country */}
      <FadeIn index={4}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection icon="globe" title={t('settings.languageAndCountry')}>
            <LanguageCountry />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Culture */}
      <FadeIn index={5}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection
            icon="party"
            title={t('settings.culture')}
            summary={s.traditions.map((tr) => t(`traditions.${tr}`)).join(', ')}
          >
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
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Step-by-step explanation: again, all or one part */}
      <FadeIn index={6}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection icon="idea" title={t('guide.section')} summary={t('guide.sectionSummary')}>
            <GuideSettings />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Backup & restore */}
      <FadeIn index={6}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection icon="cloudCheck" title={t('backup.section')} summary={t('backup.sectionSummary')}>
            <BackupSettings />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      {/* Privacy & data */}
      <FadeIn index={6}>
        <Card style={styles.sectionCard}>
          <CollapsibleSection icon="lock" title={t('settings.data')} summary={t('settings.dataSummary')}>
            {testProfileAvailable() ? (
              <>
                <View style={styles.feedbackRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="bodyStrong">{t('profile.testTitle')}</AppText>
                    <AppText variant="caption" color={colors.inkMuted}>
                      {t('profile.testBody')}
                    </AppText>
                  </View>
                  <Switch
                    value={profile === 'test'}
                    onValueChange={(v) => {
                      void actions.setProfile(v ? 'test' : 'main').then(() => {
                        if (router.canDismiss()) router.dismissAll();
                        router.replace('/');
                      });
                    }}
                    trackColor={{ false: colors.line, true: colors.sage }}
                    thumbColor={colors.surface}
                    ios_backgroundColor={colors.line}
                    accessibilityLabel={t('profile.testTitle')}
                  />
                </View>
                {profile === 'test' ? (
                  <>
                    <ListRow icon="user" title={t('account.title')} onPress={() => router.push('/account')} />
                    <AppText variant="caption" color={colors.inkMuted}>
                      {t('account.rowSummary')}
                    </AppText>
                  </>
                ) : null}
                <Divider />
              </>
            ) : null}
            <View style={styles.privacy}>
              <Icon name="lock" size={18} color={colors.sage} />
              <AppText variant="caption" color={colors.inkSoft} style={{ flex: 1 }}>
                {t('settings.privacyBody')}
              </AppText>
            </View>
            {/* Only where something can really be sent (not in the store builds). */}
            {cloudAvailable() ? (
              <View style={styles.feedbackRow}>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="bodyStrong">{t('feedback.setting')}</AppText>
                  <AppText variant="caption" color={colors.inkMuted}>
                    {t('feedback.settingBody')}
                  </AppText>
                </View>
                <Switch
                  value={s.shareFeedback === true}
                  onValueChange={(v) => {
                    actions.updateSettings({ shareFeedback: v });
                    if (!v) void clearFeedbackOutbox();
                  }}
                  trackColor={{ false: colors.line, true: colors.sage }}
                  thumbColor={colors.surface}
                  ios_backgroundColor={colors.line}
                  accessibilityLabel={t('feedback.setting')}
                />
              </View>
            ) : null}
            <Divider />
            <View style={{ gap: spacing.sm }}>
              <Button small variant="secondary" icon="download" iconPosition="left" label={t('settings.exportJson')} onPress={() => exportAs('json')} />
              <Button small variant="secondary" icon="photoAlbum" iconPosition="left" label={t('settings.exportText')} onPress={() => exportAs('text')} />
              <AppText variant="caption" color={exportFailed ? colors.terracotta : colors.inkMuted}>
                {exportFailed ? t('settings.exportFailed') : `${t('settings.exportJsonBody')}. ${t('settings.exportTextBody')}.`}
              </AppText>
            </View>
            <Divider />
            {COMMERCE.enabled ? (
              <ListRow
                icon="star"
                title={t('subscribe.settingsRow')}
                value={access.kind === 'subscribed' ? t('subscribe.settingsActive') : t('subscribe.settingsNone')}
                onPress={() => router.push('/subscribe')}
              />
            ) : null}
            {storeReviewUrl() ? (
              <ListRow icon="heart" title={t('settings.rateApp')} onPress={() => void openStoreReview()} />
            ) : null}
            <ListRow icon="shield" title={t('settings.privacyStatement')} onPress={() => router.push({ pathname: '/legal', params: { doc: 'privacy' } })} />
            <ListRow icon="book" title={t('settings.terms')} onPress={() => router.push({ pathname: '/legal', params: { doc: 'terms' } })} />
            <ListRow icon="info" title={t('settings.licenses')} onPress={() => router.push('/licenses')} />
            <Divider />
            <ListRow icon="trash" title={t('settings.deleteAll')} destructive onPress={() => router.push('/delete-data')} />
          </CollapsibleSection>
        </Card>
      </FadeIn>

      <FadeIn index={7} style={{ gap: spacing.xs, marginTop: spacing.sm }}>
        <Card style={{ gap: spacing.xs }}>
          <ListRow icon="chat" title={t('settings.contact')} onPress={() => void mailUs()} />
          <AppText variant="caption" color={colors.inkMuted} selectable>
            {t('settings.contactBody')} {LINKS.contactEmail}
          </AppText>
        </Card>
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
  sectionCard: { paddingVertical: spacing.sm },
  feedbackRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  archivedRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  signOff: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.xl },
  privacy: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
