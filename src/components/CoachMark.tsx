import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawOn } from '@/components/DrawOn';
import { HeartTrail } from '@/components/icons/Doodles';
import { AppText, Button, useScreenScroll } from '@/components/ui';
import { bubbleFits, bubbleWidth, placeBubble, targetUsable, type Rect } from '@/domain/coachLayout';
import type { GuideStep } from '@/domain/types';
import { useT } from '@/state/AppProvider';
import { useGuide } from '@/state/guide';
import { fadeIn, motion } from '@/theme/motion';
import { colors, radii, shadows, spacing } from '@/theme/tokens';

/** Light, warm dim: the screen stays recognisable around the highlighted part. */
const DIM = 'rgba(60, 44, 34, 0.30)';

interface CoachMarkProps {
  step: GuideStep;
  /** The element that is explained; it stays fully visible, never covered. */
  target: RefObject<ComponentRef<typeof View> | null>;
  /** A smaller part of it, lit up instead when the whole element leaves no room (small screens, large text). */
  fallbackTarget?: RefObject<ComponentRef<typeof View> | null>;
  /** Only when the explained part is on screen and relevant. */
  active: boolean;
  title: string;
  body: string;
  /** A soft pulse around the element (e.g. the microphone). */
  pulse?: boolean;
  /** The first real look-back: a warmer ring, a heart being drawn, one button. */
  celebrate?: boolean;
  /** Wait before showing, e.g. until answers have been revealed. */
  delay?: number;
}

/**
 * One part of the step-by-step explanation: the element is lit up and a
 * small bubble explains it in friendly words. "Skip this" and "Next" close
 * only this part; "Stop all explanations" stops the rest as well.
 */
export function CoachMark({
  step,
  target,
  fallbackTarget,
  active,
  title,
  body: text,
  pulse,
  celebrate,
  delay = 700,
}: CoachMarkProps) {
  const t = useT();
  const guide = useGuide();
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useScreenScroll();
  // Only on the screen in front (tabs stay mounted in the background).
  const focused = useIsFocused();
  const want = active && focused && guide.shows(step);
  const [rect, setRect] = useState<Rect | null>(null);
  const [bubbleHeight, setBubbleHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const [only, setOnly] = useState<'above' | undefined>(undefined);
  const scrolled = useRef(false);
  const scrolledSmall = useRef(false);

  useEffect(() => {
    // Wait for the hidden measuring pass: the bubble's real height decides where it fits.
    if (!want || !bubbleHeight) return;
    const measure = () => {
      const take = (r: Rect, side?: 'above') => {
        setOnly(side);
        setRect((old) =>
          old &&
          Math.abs(old.x - r.x) < 1 &&
          Math.abs(old.y - r.y) < 1 &&
          old.width === r.width &&
          old.height === r.height
            ? old
            : r,
        );
      };
      const room = screen.height - insets.top - insets.bottom;
      // Scroll once so the whole bubble fits next to the element.
      const bringIntoView = (y: number, flag: { current: boolean }) => {
        if (!scroller || flag.current) return false;
        flag.current = true;
        // Room above the element for the bubble; otherwise move the element up and put the bubble below it.
        const above = insets.top + 32 + bubbleHeight;
        scroller.scrollBy(y >= above ? y - above : y - (insets.top + 24));
        return true;
      };
      const node = target.current;
      if (!node) return;
      node.measureInWindow((x, y, width, height) => {
        if (height <= 0) return;
        const r = { x, y, width, height };
        if (bubbleFits(screen, insets, r, bubbleHeight)) return take(r);
        if (height + bubbleHeight + 60 <= room && bringIntoView(y, scrolled)) return;
        const small = fallbackTarget?.current;
        if (small) {
          // Too little room for the whole element: light up only its most important part.
          small.measureInWindow((fx, fy, fw, fh) => {
            const f = { x: fx, y: fy, width: fw, height: fh };
            if (fh <= 0) return;
            // The rest of the element (its buttons) stays free: the bubble goes above this part.
            if (bubbleFits(screen, insets, f, bubbleHeight, 'above')) return take(f, 'above');
            if (fy > insets.top + 32 + bubbleHeight && bringIntoView(fy, scrolledSmall)) return;
            // Smallest screens: the bubble's text scrolls, its buttons stay in view.
            if (targetUsable(screen, insets, f, 'above')) take(f, 'above');
          });
          return;
        }
        if (targetUsable(screen, insets, r)) take(r);
        else bringIntoView(y, scrolled);
      });
    };
    const first = setTimeout(measure, delay);
    // Keep looking until the element is on screen (layout, scrolling, keyboard).
    const again = setInterval(measure, 900);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [want, delay, bubbleHeight, screen, insets, scroller, target, fallbackTarget]);
  // Forget the old position when this part is no longer wanted.
  useEffect(
    () => () => {
      if (!want) return;
      scrolled.current = false;
      scrolledSmall.current = false;
      setRect(null);
    },
    [want],
  );

  const close = () => {
    setRect(null);
    guide.done(step);
  };
  const stopAll = () => {
    setRect(null);
    guide.stop();
  };

  if (!want) return null;
  const body = (maxHeight?: number) => (
    <>
      <ScrollView
        style={maxHeight !== undefined ? { maxHeight: Math.max(48, maxHeight - footerHeight) } : undefined}
        contentContainerStyle={styles.bubbleText}
        showsVerticalScrollIndicator
        bounces={false}
      >
        {celebrate ? (
          <DrawOn width={72} delay={500} duration={1600}>
            <HeartTrail scale={0.6} />
          </DrawOn>
        ) : null}
        <AppText variant="heading" accessibilityRole="header">
          {title}
        </AppText>
        <AppText color={colors.inkSoft}>{text}</AppText>
      </ScrollView>
      {/* The buttons always stay in view; only a long text scrolls. */}
      <View style={styles.footer} onLayout={(e) => setFooterHeight(Math.ceil(e.nativeEvent.layout.height))}>
        {celebrate ? (
          <View style={styles.actions}>
            <View />
            <Button small label={t('guide.lovely')} onPress={close} />
          </View>
        ) : (
          <>
            <View style={styles.actions}>
              <Pressable onPress={close} hitSlop={10} accessibilityRole="button">
                <AppText variant="label" color={colors.inkMuted}>
                  {t('guide.skipThis')}
                </AppText>
              </Pressable>
              <Button small label={t('guide.next')} onPress={close} />
            </View>
            <View style={styles.rule} />
            <Pressable onPress={stopAll} hitSlop={8} accessibilityRole="button" style={styles.stopAll}>
              <AppText variant="caption" color={colors.inkMuted} align="center">
                {t('guide.stopAll')}
              </AppText>
            </Pressable>
          </>
        )}
      </View>
    </>
  );

  if (!rect) {
    // Invisible measuring pass: how tall the bubble is with this text on this screen.
    return (
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[styles.bubble, styles.measuring, { width: bubbleWidth(screen.width) }]}
        onLayout={(e) => setBubbleHeight(Math.ceil(e.nativeEvent.layout.height))}
      >
        {body()}
      </View>
    );
  }

  const place = placeBubble(screen, insets, rect, bubbleHeight, only);
  const hole = place.hole;

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <Animated.View entering={fadeIn()} style={StyleSheet.absoluteFill} accessibilityViewIsModal>
        {/* Four soft panels around the highlighted element. */}
        <View style={[styles.dim, { top: 0, left: 0, right: 0, height: Math.max(0, hole.y) }]} />
        <View style={[styles.dim, { top: hole.y + hole.height, left: 0, right: 0, bottom: 0 }]} />
        <View
          style={[
            styles.dim,
            {
              top: hole.y,
              left: 0,
              width: Math.max(0, hole.x),
              height: hole.height,
            },
          ]}
        />
        <View
          style={[
            styles.dim,
            {
              top: hole.y,
              left: hole.x + hole.width,
              right: 0,
              height: hole.height,
            },
          ]}
        />
        <Ring hole={hole} pulse={pulse || celebrate} warm={celebrate} />
        {/* Tapping the lit element closes this part too. */}
        <Pressable
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={celebrate ? t('guide.lovely') : t('guide.next')}
          style={{
            position: 'absolute',
            top: hole.y,
            left: hole.x,
            width: hole.width,
            height: hole.height,
          }}
        />
        <View style={[styles.bubble, { left: place.left, width: place.width, top: place.top }]}>
          <View
            style={[styles.pointer, { left: place.arrowX - 7 }, place.side === 'below' ? { top: -7 } : { bottom: -7 }]}
          />
          {body(place.maxHeight)}
        </View>
      </Animated.View>
    </Modal>
  );
}

function Ring({ hole, pulse, warm }: { hole: Rect; pulse?: boolean; warm?: boolean }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!pulse || reduce) return;
    // A slow breath around the element; a few times for the celebration, then it rests.
    const breath = withSequence(
      withTiming(1, { duration: 1100, easing: motion.easing }),
      withTiming(0, { duration: 1100, easing: motion.easing }),
    );
    p.set(withRepeat(breath, warm ? 3 : -1));
  }, [pulse, warm, reduce, p]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - p.get() * 0.5,
    transform: [{ scale: 1 + p.get() * 0.025 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        {
          top: hole.y,
          left: hole.x,
          width: hole.width,
          height: hole.height,
          borderColor: warm ? colors.ochre : colors.terracotta,
          borderWidth: warm ? 3 : 2,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  dim: { position: 'absolute', backgroundColor: DIM },
  ring: { position: 'absolute', borderRadius: radii.lg },
  bubble: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    ...shadows.lifted,
  },
  bubbleText: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    paddingTop: spacing.xs,
    gap: spacing.xs,
  },
  pointer: {
    position: 'absolute',
    width: 14,
    height: 14,
    backgroundColor: colors.surface,
    transform: [{ rotate: '45deg' }],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginTop: spacing.xs,
  },
  stopAll: { alignSelf: 'center', paddingVertical: 2 },
  measuring: { position: 'absolute', top: 0, left: 0, opacity: 0 },
});
