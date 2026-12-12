import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { AppText, Button, Card, IconButton, Screen, TextField } from '@/components/ui';
import { BackupOpenError, backupSummary, openBackupFile, parseBackupFile, type BackupError, type OpenedBackup } from '@/domain/backup';
import { pickBackupFile, PickError } from '@/services/backup';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { formatDate, toISODate } from '@/utils/date';
import { devWarn } from '@/utils/log';
import { goBack } from '@/utils/navigation';

type Problem = BackupError | 'tooLarge' | 'unreadable' | 'restoreFailed';

/**
 * Restore a backup: choose the file, type the recovery code, check what is
 * inside, then replace the data on this device. Nothing on this device changes
 * until the last step, and that step rolls back on any problem.
 */
export default function RestoreScreen() {
  const { data, t, actions, dateLocale } = useApp();
  const [file, setFile] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [opened, setOpened] = useState<OpenedBackup | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [done, setDone] = useState(false);
  const hasData = data.onboarded && (data.entries.length > 0 || data.highlights.length > 0 || !!data.family?.members.length);
  const leave = () => goBack(data.onboarded ? '/settings' : '/');

  const choose = async () => {
    setProblem(null);
    try {
      const text = await pickBackupFile();
      if (text === null) return;
      parseBackupFile(text); // the outside first: is this a backup at all?
      setFile(text);
      setOpened(null);
    } catch (err) {
      if (err instanceof BackupOpenError) setProblem(err.reason);
      else if (err instanceof PickError) setProblem(err.reason);
      else setProblem('unreadable');
    }
  };

  const open = async () => {
    if (!file) return;
    setProblem(null);
    setBusy(true);
    try {
      setOpened(await openBackupFile(file, code));
    } catch (err) {
      setProblem(err instanceof BackupOpenError ? err.reason : 'damaged');
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!opened) return;
    setBusy(true);
    setProblem(null);
    try {
      await actions.restoreBackup(opened, code);
      setDone(true);
    } catch (err) {
      devWarn('Restore failed', err);
      setProblem('restoreFailed');
    } finally {
      setBusy(false);
    }
  };

  const confirmRestore = () => {
    if (!hasData) return void restore();
    const title = t('restore.replaceTitle');
    const message = t('restore.replaceBody');
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(`${title}\n\n${message}`) ?? true) void restore();
      return;
    }
    Alert.alert(title, message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('restore.replace'), style: 'destructive', onPress: () => void restore() },
    ]);
  };

  const summary = opened ? backupSummary(opened.data) : null;
  const createdOn = opened?.createdAt ? formatDate(toISODate(new Date(opened.createdAt)), dateLocale) : '';

  const footer = done ? (
    <Button
      label={t('restore.toToday')}
      icon="arrowRight"
      onPress={() => {
        if (router.canDismiss()) router.dismissAll();
        router.replace(opened?.data.onboarded ? '/today' : '/');
      }}
    />
  ) : opened ? (
    <>
      <Button label={t('restore.replace')} icon="refresh" iconPosition="left" disabled={busy} onPress={confirmRestore} />
      <Button variant="ghost" label={t('common.cancel')} onPress={leave} />
    </>
  ) : file ? (
    <>
      <Button label={t('restore.open')} icon="key" iconPosition="left" disabled={busy || code.trim().length < 5} onPress={() => void open()} />
      <Button variant="ghost" label={t('restore.otherFile')} onPress={() => void choose()} />
    </>
  ) : (
    <>
      <Button label={t('restore.choose')} icon="journal" iconPosition="left" onPress={() => void choose()} />
      <Button variant="ghost" label={t('common.cancel')} onPress={leave} />
    </>
  );

  return (
    <Screen padTop={false} contentStyle={{ paddingTop: spacing.xl }} footer={footer}>
      <View style={styles.header}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {t('restore.title')}
        </AppText>
        <IconButton icon="close" label={t('common.close')} onPress={leave} />
      </View>

      {done ? (
        <FadeIn index={0}>
          <Card style={{ gap: spacing.sm }}>
            <AppText variant="label">{t('restore.doneTitle')}</AppText>
            <AppText color={colors.inkSoft}>{t('restore.doneBody')}</AppText>
          </Card>
        </FadeIn>
      ) : opened && summary ? (
        <FadeIn index={0} style={{ gap: spacing.md }}>
          <Card style={{ gap: spacing.xs }}>
            <AppText variant="label">{summary.familyName || t('restore.unnamed')}</AppText>
            {createdOn ? (
              <AppText variant="caption" color={colors.inkMuted}>
                {t('restore.madeOn', { date: createdOn })}
              </AppText>
            ) : null}
            <AppText color={colors.inkSoft}>{t('restore.members', { count: summary.members })}</AppText>
            <AppText color={colors.inkSoft}>{t('restore.evenings', { count: summary.evenings })}</AppText>
            <AppText color={colors.inkSoft}>{t('restore.highlights', { count: summary.highlights })}</AppText>
          </Card>
          <AppText variant="caption" color={colors.inkMuted}>
            {hasData ? t('restore.replaceBody') : t('restore.readyBody')}
          </AppText>
        </FadeIn>
      ) : (
        <FadeIn index={0} style={{ gap: spacing.md }}>
          <AppText color={colors.inkSoft}>{t('restore.body')}</AppText>
          {file ? (
            <Card style={{ gap: spacing.sm }}>
              <AppText variant="label">{t('restore.fileChosen')}</AppText>
              <TextField
                label={t('restore.codeLabel')}
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
                maxLength={40}
                onSubmitEditing={() => void open()}
              />
              <AppText variant="caption" color={colors.inkMuted}>
                {t('restore.codeHint')}
              </AppText>
            </Card>
          ) : null}
        </FadeIn>
      )}

      {busy ? (
        <View style={styles.row}>
          <ActivityIndicator color={colors.terracotta} />
          <AppText variant="caption" color={colors.inkMuted}>
            {opened ? t('restore.restoring') : t('restore.opening')}
          </AppText>
        </View>
      ) : null}
      {problem ? (
        <AppText variant="caption" color={colors.terracotta} accessibilityRole="alert">
          {t(`restore.error.${problem}`)}
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
