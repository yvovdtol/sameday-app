import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LogoMark } from '@/components/Logo';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { devWarn } from '@/utils/log';

/**
 * The family's data is on the phone but cannot be opened right now. Shown
 * instead of the welcome screen, which would look as if everything were gone
 * and let a new start replace the memories.
 */
export function RecoverScreen() {
  const { t, actions } = useApp();
  const [sure, setSure] = useState(false);
  const [failed, setFailed] = useState(false);

  const startAgain = () => {
    actions.startAgain().catch((err) => {
      devWarn('Could not set the data aside', err);
      setFailed(true);
    });
  };

  return (
    <Screen
      footer={
        sure ? (
          <View style={{ gap: spacing.sm }}>
            <Button label={t('common.cancel')} onPress={() => setSure(false)} />
            <Button small variant="ghost" label={t('errors.startAgain')} onPress={startAgain} />
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Button label={t('errors.tryAgain')} icon="refresh" iconPosition="left" onPress={actions.retryLoad} />
            <Button variant="secondary" label={t('welcome.restore')} onPress={() => router.push('/restore')} />
            <Button small variant="ghost" label={t('errors.startAgain')} onPress={() => setSure(true)} />
          </View>
        )
      }
    >
      <View style={styles.logo}>
        <LogoMark size={96} />
      </View>
      <Card style={{ gap: spacing.sm }}>
        <AppText variant="title" accessibilityRole="header">
          {t(sure ? 'errors.startAgainTitle' : 'errors.recoverTitle')}
        </AppText>
        <AppText color={colors.inkSoft}>{t(sure ? 'errors.startAgainBody' : 'errors.recoverBody')}</AppText>
        {failed ? <AppText color={colors.terracotta}>{t('errors.loadFailed')}</AppText> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ logo: { alignItems: 'center', paddingVertical: spacing.xl } });
