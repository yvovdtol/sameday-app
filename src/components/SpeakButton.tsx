import { type ComponentRef, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { CoachMark } from '@/components/CoachMark';
import { AppText, Icon, PressableScale } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { localeInfo } from '@/i18n/locales';
import { useSpeechInput } from '@/state/speech';
import { motion } from '@/theme/motion';
import { colors, spacing } from '@/theme/tokens';

/**
 * Tap to Speak: a small, quiet microphone at the bottom right inside an
 * answer field (the field's box holds the text input and this row). The phone turns speech
 * into text on the device itself; the text lands in the field and can be
 * edited. No sound is kept. Hidden where on-device recognition is missing.
 *
 * Mount it with `key` set to the speaker, so a new turn always starts fresh.
 */
export function SpeakButton({
  text,
  onText,
  name,
  explain,
}: {
  text: string;
  onText: (v: string) => void;
  /** Whose answer it is, for the spoken label and the explanation. */
  name: string;
  /** Show the explanation bubble the first time. */
  explain?: boolean;
}) {
  const { t, locale, dateLocale } = useApp();
  const speech = useSpeechInput(dateLocale, localeInfo(locale).defaultTag, text, onText);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const listening = speech.status === 'listening';

  if (!speech.available) return null;
  return (
    <View style={styles.wrap}>
      {speech.status !== 'idle' ? (
        <AppText
          variant="caption"
          color={speech.status === 'listening' ? colors.terracotta : colors.inkMuted}
          style={styles.status}
          accessibilityLiveRegion="polite"
        >
          {speech.status === 'listening'
            ? t('speak.listening')
            : speech.status === 'failed'
              ? `${t('speak.failed')}${speech.code ? ` (${speech.code})` : ''}`
              : t(`speak.${speech.status}`)}
        </AppText>
      ) : (
        <View style={styles.status} />
      )}
      <View ref={ref} collapsable={false} style={styles.target}>
        <PressableScale
          onPress={() => void speech.toggle()}
          accessibilityRole="button"
          accessibilityState={{ selected: listening }}
          accessibilityLabel={listening ? t('speak.stop') : t('speak.start', { name })}
          hitSlop={8}
          style={[styles.button, listening && styles.buttonOn]}
        >
          {listening ? <Listening /> : null}
          <Icon name="mic" size={18} color={listening ? colors.onAccent : colors.inkMuted} strokeWidth={2} />
        </PressableScale>
      </View>
      <CoachMark
        step="speak"
        target={ref}
        active={!!explain}
        pulse
        title={t('guide.speakTitle')}
        body={t('guide.speakBody', { name })}
      />
    </View>
  );
}

/** A slow, soft ring while listening (still with "Reduce motion"). */
function Listening() {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!reduce) p.set(withRepeat(withTiming(1, { duration: 1600, easing: motion.easing }), -1));
  }, [reduce, p]);
  const style = useAnimatedStyle(() => ({ opacity: 0.45 * (1 - p.get()), transform: [{ scale: 1 + p.get() * 0.45 }] }));
  return <Animated.View pointerEvents="none" style={[styles.halo, style]} />;
}

const MIC = 32;

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: 6,
    paddingBottom: 6,
  },
  target: { borderRadius: MIC / 2 },
  button: {
    width: MIC,
    height: MIC,
    borderRadius: MIC / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOn: { backgroundColor: colors.terracotta },
  halo: { position: 'absolute', width: MIC, height: MIC, borderRadius: MIC / 2, backgroundColor: colors.terracotta },
  status: { flex: 1 },
});
