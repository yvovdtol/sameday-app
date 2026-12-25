import { createContext, useContext, useMemo, useRef, type ComponentRef, type ReactNode } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { plainNumber } from '@/theme/animatedValue';
import { useSmoothValue } from '@/theme/motion';
import { colors, fonts, radii, shadows, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
/** Text fields show their own focus state; hide the browser's focus ring on the web. */
export const NO_WEB_OUTLINE: TextStyle = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  /** Set false when a navigator header already handles the top inset. */
  padTop?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  background?: string;
}

/** Lets an explanation bubble scroll its element into view (see CoachMark). */
export interface ScreenScroll {
  scrollBy(dy: number): void;
}
export const ScreenScrollContext = createContext<ScreenScroll | null>(null);
export const useScreenScroll = () => useContext(ScreenScrollContext);

export function Screen({
  children,
  scroll = true,
  footer,
  padTop = true,
  contentStyle,
  background = colors.background,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const scroller = useMemo<ScreenScroll>(
    () => ({
      scrollBy(dy) {
        scrollRef.current?.scrollTo({ y: Math.max(0, offset.current + dy), animated: true });
      },
    }),
    [],
  );
  const content = [
    styles.content,
    { paddingTop: padTop ? insets.top + spacing.md : spacing.md },
    !footer && { paddingBottom: insets.bottom + spacing.xxl },
    contentStyle,
  ];
  return (
    <View style={[styles.flex, { backgroundColor: background }]}>
      {scroll ? (
        <ScreenScrollContext.Provider value={scroller}>
        <ScrollView
          ref={scrollRef}
          onScroll={(e) => {
            offset.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={32}
          style={styles.flex}
          contentContainerStyle={content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets
        >
          {children}
        </ScrollView>
        </ScreenScrollContext.Provider>
      ) : (
        <View style={[styles.flex, ...content]}>{children}</View>
      )}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md, backgroundColor: background }]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'surface' | 'muted' | 'accent' | 'sage' | 'ink';
  onPress?: () => void;
  accessibilityLabel?: string;
}

const TONES = {
  surface: colors.surface,
  muted: colors.surfaceMuted,
  accent: colors.terracottaSoft,
  sage: colors.sageSoft,
  ink: colors.ink,
};

export function Card({ children, style, tone = 'surface', onPress, accessibilityLabel }: CardProps) {
  const cardStyle = [
    styles.card,
    { backgroundColor: TONES[tone] },
    tone === 'surface' && shadows.soft,
    style,
  ];
  if (onPress) {
    return (
      <PressableScale onPress={onPress} scaleTo={0.985} style={cardStyle} accessibilityLabel={accessibilityLabel}>
        {children}
      </PressableScale>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}

// ---------------------------------------------------------------------------
// Chip
// ---------------------------------------------------------------------------

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leading?: ReactNode;
}

export function Chip({ label, selected, onPress, leading }: ChipProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!selected }}
      accessibilityLabel={label}
      style={[styles.chip, selected ? styles.chipOn : styles.chipOff]}
    >
      {leading}
      {selected && !leading ? <Icon name="check" size={15} color={colors.onAccent} strokeWidth={2.4} /> : null}
      <AppText variant="label" color={selected ? colors.onAccent : colors.inkSoft}>
        {label}
      </AppText>
    </PressableScale>
  );
}

export function ChipGroup({ children }: { children: ReactNode }) {
  return <View style={styles.chipGroup}>{children}</View>;
}

// ---------------------------------------------------------------------------
// Form controls
// ---------------------------------------------------------------------------

interface TextFieldProps extends TextInputProps {
  label?: string;
}

export function TextField({ label, style, multiline, ...rest }: TextFieldProps) {
  return (
    <View style={{ gap: spacing.xs }}>
      {label ? (
        <AppText variant="overline" color={colors.inkMuted}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        importantForAutofill="no"
        placeholderTextColor={colors.inkFaint}
        selectionColor={colors.terracotta}
        multiline={multiline}
        accessibilityLabel={label ?? rest.placeholder}
        {...rest}
        style={[styles.input, multiline && styles.inputMultiline, NO_WEB_OUTLINE, style]}
      />
    </View>
  );
}

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  format?: (value: number) => string;
  label?: string;
}

export function Stepper({ value, onChange, min = 0, max = 99, format, label }: StepperProps) {
  return (
    <View style={styles.stepper} accessibilityLabel={label} accessibilityValue={{ now: value, min, max }}>
      <PressableScale
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        style={[styles.stepperButton, value <= min && { opacity: 0.35 }]}
        accessibilityLabel="−"
      >
        <Icon name="minus" size={20} />
      </PressableScale>
      <AppText variant="heading" style={styles.stepperValue}>
        {format ? format(value) : value}
      </AppText>
      <PressableScale
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        style={[styles.stepperButton, value >= max && { opacity: 0.35 }]}
        accessibilityLabel="+"
      >
        <Icon name="plus" size={20} />
      </PressableScale>
    </View>
  );
}

interface ToggleRowProps {
  title: string;
  body?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}

export function ToggleRow({ title, body, value, onValueChange }: ToggleRowProps) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        {body ? (
          <AppText variant="caption" color={colors.inkMuted}>
            {body}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.line, true: colors.sage }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.line}
        accessibilityLabel={title}
      />
    </View>
  );
}

interface ListRowProps {
  title: string;
  value?: string;
  icon?: IconName;
  leading?: ReactNode;
  onPress?: () => void;
  destructive?: boolean;
}

export function ListRow({ title, value, icon, leading, onPress, destructive }: ListRowProps) {
  const inner = (
    <>
      {leading}
      {icon ? <Icon name={icon} size={20} color={destructive ? colors.danger : colors.inkSoft} /> : null}
      <AppText variant="bodyStrong" style={{ flex: 1 }} color={destructive ? colors.danger : colors.ink}>
        {title}
      </AppText>
      {value ? (
        <AppText variant="label" color={colors.inkMuted}>
          {value}
        </AppText>
      ) : null}
      {onPress && !destructive ? <Icon name="chevronRight" size={18} color={colors.inkFaint} /> : null}
    </>
  );
  return onPress ? (
    <PressableScale onPress={onPress} scaleTo={0.99} style={styles.row} accessibilityLabel={title}>
      {inner}
    </PressableScale>
  ) : (
    <View style={styles.row}>{inner}</View>
  );
}

export function Divider({ inset = 0 }: { inset?: number }) {
  return <View style={[styles.divider, { marginLeft: inset }]} />;
}

export function SectionTitle({ children, action }: { children: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <AppText variant="overline" color={colors.inkMuted}>
        {children}
      </AppText>
      {action}
    </View>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  tone = 'surface',
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  tone?: 'surface' | 'clear';
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      hitSlop={8}
      style={[styles.iconButton, tone === 'surface' && { backgroundColor: colors.surface, ...shadows.soft }]}
    >
      <Icon name={icon} size={20} />
    </PressableScale>
  );
}

/** Thin progress bar used in onboarding and the answer flow. */
/** A thin progress line that glides to its new value (instant with "Reduce motion"). */
export function Progress({ value }: { value: number }) {
  const clamped = Math.min(1, Math.max(0, value));
  const smooth = useSmoothValue(clamped);
  const fill = useAnimatedStyle(() => ({ width: `${plainNumber(smooth.get() * 100)}%` }));
  return (
    <View style={styles.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(clamped * 100), min: 0, max: 100 }}>
      <Animated.View style={[styles.progressFill, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, gap: spacing.lg },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  card: {
    borderRadius: radii.xl,
    padding: spacing.xl,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipOff: { backgroundColor: colors.surface, borderColor: colors.line },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  input: {
    minHeight: 56,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
  },
  inputMultiline: { minHeight: 96, paddingTop: 16, paddingBottom: 16, textAlignVertical: 'top', lineHeight: 24 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 6,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: { minWidth: 80, textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingVertical: spacing.xs,
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.lineStrong },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: colors.terracotta },
});
