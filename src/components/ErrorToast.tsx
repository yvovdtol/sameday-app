import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/state/AppProvider';
import { colors, radii, shadows, spacing } from '@/theme/tokens';
import { SameDayIcon } from './icons/SameDayIcon';
import { AppText } from './ui/AppText';
import { PressableScale } from './ui/PressableScale';

/** A calm, dismissable message when loading or saving fails. */
export function ErrorToast() {
  const { error, dismissError, t } = useApp();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(dismissError, 8000);
    return () => clearTimeout(timer);
  }, [error, dismissError]);

  if (!error) return null;
  return (
    <Animated.View
      entering={FadeInDown.duration(240)}
      exiting={FadeOutDown.duration(200)}
      style={[styles.wrap, { bottom: insets.bottom + spacing.xl }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.toast}>
        <SameDayIcon name="cloud" size={26} variant="duo" />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="bodyStrong">{t('errors.title')}</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            {t(`errors.${error}`)}
          </AppText>
        </View>
        <PressableScale onPress={dismissError} accessibilityLabel={t('common.close')} style={styles.close}>
          <SameDayIcon name="close" size={18} color={colors.inkMuted} />
        </PressableScale>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  toast: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.soft,
  },
  close: { padding: 4 },
});
