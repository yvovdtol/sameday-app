import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import { LogoMark } from '@/components/Logo';
import { HeartTrail, Squiggle, SunCorner, TableScene } from '@/components/icons/Doodles';
import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/theme/tokens';

/** Logical size of the card; captured at 1080×1920 (9:16). */
export const CARD_WIDTH = 360;
export const CARD_HEIGHT = 640;

export interface ShareCardTexts {
  label: string;
  question: string;
  slogan: string;
  invite: string;
  link: string | null;
}

/**
 * The visual share card for Stories and status updates, in the SameDay style.
 * It only shows the question and an invitation: never answers, names, ages
 * or other family details (it receives nothing else).
 */
export function ShareCard({ texts, ref }: { texts: ShareCardTexts; ref?: Ref<ComponentRef<typeof View>> }) {
  const size = texts.question.length > 110 ? 26 : texts.question.length > 70 ? 30 : 34;
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <SunCorner scale={1.6} style={styles.sun} />
      <View style={styles.brand}>
        <LogoMark size={44} />
        <AppText allowFontScaling={false} style={styles.wordmark}>
          SameDay
        </AppText>
      </View>

      <View style={styles.middle}>
        <AppText allowFontScaling={false} variant="overline" color={colors.terracotta}>
          {texts.label}
        </AppText>
        <AppText allowFontScaling={false} style={[styles.question, { fontSize: size, lineHeight: size * 1.22 }]}>
          {texts.question}
        </AppText>
        <Squiggle width={96} />
      </View>

      <View style={styles.bottom}>
        <TableScene scale={0.8} />
        <AppText allowFontScaling={false} style={styles.slogan} align="center">
          {texts.slogan}
        </AppText>
        <HeartTrail scale={0.5} />
        <AppText allowFontScaling={false} variant="caption" color={colors.inkSoft} align="center">
          {texts.invite}
        </AppText>
        {texts.link ? (
          <AppText allowFontScaling={false} variant="label" color={colors.terracotta} align="center">
            {texts.link}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: colors.background,
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 36,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  sun: { position: 'absolute', top: 0, right: 0 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wordmark: { fontFamily: fonts.display, fontSize: 24, color: colors.ink },
  middle: { gap: 16 },
  question: { fontFamily: fonts.display, color: colors.ink, letterSpacing: -0.3 },
  bottom: { alignItems: 'center', gap: 8 },
  slogan: { fontFamily: fonts.displayItalic, fontSize: 15, color: colors.inkSoft },
});
