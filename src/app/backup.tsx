import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Share, StyleSheet, View } from 'react-native';
import { CheckRow } from '@/components/CheckRow';
import { FadeIn } from '@/components/FadeIn';
import { RecoveryCode } from '@/components/RecoveryCode';
import { AppText, Button, Card, IconButton, Screen } from '@/components/ui';
import { formatRecoveryCode } from '@/domain/backup';
import { getOrCreateRecoveryCode } from '@/services/backup';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { devWarn } from '@/utils/log';
import { formatDate, toISODate } from '@/utils/date';
import { goBack } from '@/utils/navigation';

type Status = 'idle' | 'working' | 'done' | 'failed';

/**
 * Make an encrypted backup. The family keeps the file wherever they like;
 * SameDay never receives it. The recovery code is shown here, and before the
 * first backup the family confirms they wrote it down.
 */
export default function BackupScreen() {
  const { data, t, actions, dateLocale } = useApp();
  const [code, setCode] = useState<string | null>(null);
  const [codeFailed, setCodeFailed] = useState(false);
  const [noted, setNoted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);
  const first = !data.settings.lastBackupAt;

  useEffect(() => {
    let alive = true;
    getOrCreateRecoveryCode().then(
      (r) => alive && setCode(r.code),
      (err) => {
        devWarn('Could not prepare the recovery code', err);
        if (alive) setCodeFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, []);

  const make = async () => {
    if (!code) return;
    setStatus('working');
    try {
      await actions.createBackup(code, t('backup.shareTitle'));
      setStatus('done');
    } catch (err) {
      devWarn('Could not make a backup', err);
      setStatus('failed');
    }
  };

  /**
   * Open the family's own mail app with the code filled in; they choose the
   * address. Without a mail app, fall back to the share sheet. SameDay never
   * sends or receives the code.
   */
  const mailCode = async () => {
    if (!code) return;
    const subject = t('backup.mailSubject');
    const body = t('backup.mailBody', { code: formatRecoveryCode(code) });
    try {
      await Linking.openURL(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    } catch (err) {
      devWarn('No mail app, using the share sheet', err);
      try {
        await Share.share({ title: subject, message: body });
      } catch (shareErr) {
        devWarn('Could not share the recovery code', shareErr);
      }
    }
  };

  /**
   * Copy the code, marked as sensitive: Android 13+ then hides it from the
   * clipboard preview and keyboards; on iOS it stays on this device and is
   * cleared from the clipboard after ten minutes.
   */
  const copyCode = async () => {
    if (!code) return;
    try {
      await Clipboard.setStringAsync(formatRecoveryCode(code), {
        android: { isSensitive: true },
        ios: { localOnly: true, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
      });
      setCopied(true);
    } catch (err) {
      devWarn('Could not copy the recovery code', err);
    }
  };

  const last = data.settings.lastBackupAt;

  return (
    <Screen
      padTop={false}
      contentStyle={{ paddingTop: spacing.xl }}
      footer={
        <>
          <Button
            label={status === 'done' ? t('backup.again') : t('backup.make')}
            icon="download"
            iconPosition="left"
            disabled={!code || status === 'working' || (first && !noted)}
            onPress={() => void make()}
          />
          <Button variant="ghost" label={status === 'done' ? t('common.close') : t('common.cancel')} onPress={() => goBack('/settings')} />
        </>
      }
    >
      <View style={styles.header}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {t('backup.title')}
        </AppText>
        <IconButton icon="close" label={t('common.close')} onPress={() => goBack('/settings')} />
      </View>
      <FadeIn index={0} style={{ gap: spacing.sm }}>
        <AppText color={colors.inkSoft}>{t('backup.body')}</AppText>
        <AppText variant="caption" color={colors.inkMuted}>
          {last ? t('backup.last', { date: formatDate(toISODate(new Date(last)), dateLocale) }) : t('backup.never')}
        </AppText>
      </FadeIn>
      <FadeIn index={1}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="label">{t('backup.codeTitle')}</AppText>
          {code ? (
            <RecoveryCode code={code} label={t('backup.codeTitle')} />
          ) : codeFailed ? (
            <AppText variant="caption" color={colors.terracotta}>
              {t('backup.codeFailed')}
            </AppText>
          ) : (
            <ActivityIndicator color={colors.terracotta} />
          )}
          <AppText variant="caption" color={colors.inkSoft}>
            {t('backup.codeBody')}
          </AppText>
          {code ? (
            <View style={{ gap: spacing.xs }}>
              <Button
                small
                variant="secondary"
                icon={copied ? 'check' : undefined}
                iconPosition="left"
                label={copied ? t('backup.copied') : t('backup.copyCode')}
                onPress={() => void copyCode()}
              />
              <Button small variant="secondary" icon="letter" iconPosition="left" label={t('backup.mailCode')} onPress={() => void mailCode()} />
              <AppText variant="caption" color={colors.inkMuted}>
                {t('backup.mailHint')}
              </AppText>
            </View>
          ) : null}
          {first ? <CheckRow checked={noted} onChange={setNoted} label={t('backup.codeNoted')} /> : null}
        </Card>
      </FadeIn>
      <FadeIn index={2} style={{ gap: spacing.xs }}>
        {status === 'working' ? (
          <View style={styles.row}>
            <ActivityIndicator color={colors.terracotta} />
            <AppText variant="caption" color={colors.inkMuted}>
              {t('backup.working')}
            </AppText>
          </View>
        ) : null}
        {status === 'done' ? (
          <AppText variant="caption" color={colors.sage}>
            {t('backup.done')}
          </AppText>
        ) : null}
        {status === 'failed' ? (
          <AppText variant="caption" color={colors.terracotta}>
            {t('backup.failed')}
          </AppText>
        ) : null}
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
