import { useEffect, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { AppText, Button, Card, Icon, IconButton, Screen, TextField } from '@/components/ui';
import { getCloud } from '@/services/cloud';
import type { AuthProblem } from '@/services/cloud/auth';
import type { SyncStatus } from '@/services/cloud/syncedRepository';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing } from '@/theme/tokens';
import { goBack } from '@/utils/navigation';

type Step = 'email' | 'code' | 'signedIn';
type Notice = { tone: 'ok' | 'problem'; text: string } | null;

const NO_SYNC: SyncStatus = { familyId: null, dirty: [], lastSyncedAt: null, sending: false, lastError: null };
const noop = () => () => undefined;

function errorText(error: unknown): string {
  if (!error) return 'unknown';
  const e = error as { code?: string; message?: string; details?: string; hint?: string };
  return [e.code, e.message, e.details, e.hint].filter(Boolean).join(' – ').slice(0, 300) || String(error);
}

/**
 * Account and cloud copy (beta, staging builds only). Optional: without an
 * account everything stays on this phone, exactly as before.
 */
export default function AccountScreen() {
  const { t, data, dateLocale, actions, profile } = useApp();
  const cloud = getCloud();
  const sync = useSyncExternalStore(cloud?.sync.subscribe ?? noop, cloud?.sync.getSnapshot ?? (() => NO_SYNC));
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [cloudHasFamily, setCloudHasFamily] = useState<boolean | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [fictional, setFictional] = useState(false);

  const problem = (p: AuthProblem) => {
    const key = ({
      invalidEmail: 'account.errInvalidEmail',
      invalidCode: 'account.errInvalidCode',
      wrongCode: 'account.errWrongCode',
      tooMany: 'account.errTooMany',
      offline: 'account.errOffline',
      unknown: 'account.errUnknown',
    } as const)[p];
    setNotice({ tone: 'problem', text: t(key) });
  };

  useEffect(() => {
    if (!cloud) return;
    let alive = true;
    void cloud.auth.currentEmail().then((e) => {
      if (!alive || !e) return;
      setEmail(e);
      setStep('signedIn');
    });
    void cloud.sync.status();
    return () => {
      alive = false;
    };
  }, [cloud]);

  // Once signed in and not linked: does this account already have a cloud family?
  useEffect(() => {
    if (!cloud || step !== 'signedIn' || sync.familyId) return;
    let alive = true;
    cloud
      .cloudFamily()
      .then((f) => alive && setCloudHasFamily(f !== null))
      .catch((err: unknown) => {
        if (!alive) return;
        setCloudHasFamily(null);
        setNotice({ tone: 'problem', text: `${t('account.errUnknown')}\n(cloud: ${errorText(err)})` });
      });
    return () => {
      alive = false;
    };
  }, [cloud, step, sync.familyId, t]);

  // The family's own data never goes to the cloud from this screen.
  if (!cloud || profile !== 'test') return null;

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setNotice(null);
    try {
      await task();
    } catch {
      setNotice({ tone: 'problem', text: t('account.errUnknown') });
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      const res = await cloud.auth.requestCode(email);
      if (!res.ok) return problem(res.problem);
      setCode('');
      setStep('code');
    });

  const verify = () =>
    run(async () => {
      const res = await cloud.auth.verifyCode(email, code);
      if (!res.ok) return problem(res.problem);
      setStep('signedIn');
    });

  const upload = () =>
    run(async () => {
      const res = await cloud.upload();
      if (res.status === 'done') {
        await actions.reload();
        setNotice({ tone: 'ok', text: t('account.uploadDone') });
      } else if (res.status === 'cloudNotEmpty') setNotice({ tone: 'problem', text: t('account.cloudNotEmpty') });
      else if (res.status === 'failed') {
        // Test builds only: the technical reason helps to find the cause.
        const detail = res.check
          ? (['members', 'entries', 'answers', 'highlights', 'specialDays'] as const)
              .filter((k) => res.check![k][0] !== res.check![k][1])
              .map((k) => `${k} ${res.check![k][0]}≠${res.check![k][1]}`)
              .concat(res.check.mismatchedAnswers ? [`answers text ${res.check.mismatchedAnswers}`] : [])
              .join(', ')
          : errorText(res.error);
        setNotice({ tone: 'problem', text: `${t('account.uploadFailed')}
(${res.step}: ${detail})` });
      } else setNotice({ tone: 'problem', text: t('account.uploadFailed') });
    });

  const restore = () =>
    run(async () => {
      const res = await cloud.restore();
      if (res === 'done') {
        await actions.reload();
        setNotice({ tone: 'ok', text: t('account.restoreDone') });
      } else setNotice({ tone: 'problem', text: t('account.errUnknown') });
    });

  const signOut = () =>
    run(async () => {
      await cloud.auth.signOut();
      setStep('email');
      setCloudHasFamily(null);
    });

  const deleteAccount = () =>
    run(async () => {
      const res = await cloud.auth.deleteAccount();
      if (!res.ok) return problem(res.problem);
      setConfirmDelete(false);
      setStep('email');
      setEmail('');
      setCloudHasFamily(null);
      setNotice({ tone: 'ok', text: t('account.deleteDone') });
    });

  const hasLocalFamily = !!data.family;
  const lastSynced = sync.lastSyncedAt
    ? new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(sync.lastSyncedAt))
    : null;

  return (
    <Screen padTop={false} contentStyle={{ paddingTop: spacing.xl }}>
      <View style={styles.header}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {t('account.title')}
        </AppText>
        <IconButton icon="close" label={t('common.close')} onPress={() => goBack('/settings')} />
      </View>

      <FadeIn index={0}>
        <Card style={styles.note}>
          <AppText variant="caption" color={colors.inkSoft}>
            {t('account.betaNote')}
          </AppText>
        </Card>
      </FadeIn>

      {step === 'email' ? (
        <FadeIn index={1} style={styles.block}>
          <AppText color={colors.inkSoft}>{t('account.intro')}</AppText>
          <TextField
            label={t('account.email')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            inputMode="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={sendCode}
          />
          <Button label={t('account.sendCode')} onPress={sendCode} disabled={busy || !email.trim()} />
        </FadeIn>
      ) : null}

      {step === 'code' ? (
        <FadeIn index={1} style={styles.block}>
          <AppText color={colors.inkSoft}>{t('account.codeSent', { email: email.trim() })}</AppText>
          <TextField
            label={t('account.code')}
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 8))}
            keyboardType="number-pad"
            inputMode="numeric"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            returnKeyType="done"
            onSubmitEditing={verify}
          />
          <Button label={t('account.signIn')} onPress={verify} disabled={busy || code.length < 6} />
          <Button variant="ghost" label={t('account.otherEmail')} onPress={() => setStep('email')} disabled={busy} />
        </FadeIn>
      ) : null}

      {step === 'signedIn' ? (
        <FadeIn index={1} style={styles.block}>
          <AppText variant="bodyStrong">{t('account.signedInAs', { email })}</AppText>

          {sync.familyId ? (
            <Card style={styles.block}>
              <AppText>{t('account.linked')}</AppText>
              {sync.dirty.length ? (
                <AppText variant="caption" color={colors.inkMuted}>
                  {t('account.pending', { count: sync.dirty.length })}
                </AppText>
              ) : null}
              {lastSynced ? (
                <AppText variant="caption" color={colors.inkMuted}>
                  {t('account.lastSynced', { time: lastSynced })}
                </AppText>
              ) : null}
              <Button
                small
                variant="secondary"
                icon="refresh"
                iconPosition="left"
                label={t('account.syncNow')}
                onPress={() => run(() => cloud.sync.flush())}
                disabled={busy || sync.sending}
              />
            </Card>
          ) : cloudHasFamily && !hasLocalFamily ? (
            <Card style={styles.block}>
              <AppText>{t('account.restoreBody')}</AppText>
              <Button label={t('account.restore')} onPress={restore} disabled={busy} />
            </Card>
          ) : cloudHasFamily ? (
            <Card style={styles.block}>
              <AppText color={colors.inkSoft}>{t('account.cloudNotEmpty')}</AppText>
            </Card>
          ) : hasLocalFamily && cloudHasFamily === false ? (
            <Card style={styles.block}>
              <AppText>{t('account.notLinked')}</AppText>
              <Pressable
                onPress={() => setFictional((f) => !f)}
                style={styles.check}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: fictional }}
              >
                <View style={[styles.box, fictional && styles.boxOn]}>
                  {fictional ? <Icon name="check" size={16} color={colors.surface} strokeWidth={2.6} /> : null}
                </View>
                <AppText style={{ flex: 1 }}>{t('account.fictionalConfirm')}</AppText>
              </Pressable>
              <Button label={busy ? t('account.uploadBusy') : t('account.upload')} onPress={upload} disabled={busy || !fictional} />
            </Card>
          ) : null}

          <View style={styles.block}>
            <Button variant="secondary" label={t('account.signOut')} onPress={signOut} disabled={busy} />
            <AppText variant="caption" color={colors.inkMuted}>
              {t('account.signOutBody')}
            </AppText>
          </View>

          {confirmDelete ? (
            <Card style={styles.block}>
              <AppText variant="bodyStrong">{t('account.deleteConfirmTitle')}</AppText>
              <AppText color={colors.inkSoft}>{t('account.deleteConfirmBody')}</AppText>
              <Button icon="trash" iconPosition="left" label={t('account.deleteAccount')} onPress={deleteAccount} disabled={busy} />
              <Button variant="ghost" label={t('common.cancel')} onPress={() => setConfirmDelete(false)} disabled={busy} />
            </Card>
          ) : (
            <Button variant="ghost" icon="trash" iconPosition="left" label={t('account.deleteAccount')} onPress={() => setConfirmDelete(true)} disabled={busy} />
          )}
        </FadeIn>
      ) : null}

      {notice ? (
        <AppText
          variant="caption"
          color={notice.tone === 'ok' ? colors.sage : colors.terracotta}
          accessibilityLiveRegion="polite"
          style={{ marginTop: spacing.sm }}
        >
          {notice.text}
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  note: { backgroundColor: colors.surfaceMuted },
  block: { gap: spacing.md },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  box: {
    width: 26,
    height: 26,
    borderRadius: radii.sm,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
});
