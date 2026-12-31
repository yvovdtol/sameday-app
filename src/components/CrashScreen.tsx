import type { ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { createTranslator, deviceLocale } from '@/i18n';
import { colors, spacing } from '@/theme/tokens';
import { devWarn } from '@/utils/log';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';

/**
 * Shown when a screen fails while drawing, instead of an empty white screen.
 * It stands outside the app's own state (that may be what failed), so it uses
 * the phone's language and no animations. "Try again" starts the app afresh.
 */
export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const t = createTranslator(deviceLocale());
  useEffect(() => {
    devWarn('A screen failed', error);
    // The failure may come before the app was ready.
    SplashScreen.hideAsync().catch(() => undefined);
  }, [error]);

  return (
    <View style={styles.screen}>
      <AppText variant="title" align="center" accessibilityRole="header">
        {t('errors.crashTitle')}
      </AppText>
      <AppText color={colors.inkSoft} align="center">
        {t('errors.crashBody')}
      </AppText>
      <Button label={t('errors.tryAgain')} onPress={() => void retry()} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: spacing.lg, padding: spacing.xl, backgroundColor: colors.background },
});
