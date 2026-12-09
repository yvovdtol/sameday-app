import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { IconName } from '@/components/icons/SameDayIcon';
import { AppText, Icon, PressableScale } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import { fadeIn } from '@/theme/motion';

/**
 * A settings section that folds open and closed. The header always shows the
 * title and a one-line summary of the current choice, so a closed section
 * still tells you what is set. Opening fades the content in; no sliding.
 */
export function CollapsibleSection({
  title,
  summary,
  icon,
  initiallyOpen = false,
  children,
}: {
  title: string;
  summary?: string;
  icon?: IconName;
  initiallyOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View style={styles.section}>
      <PressableScale
        onPress={() => setOpen((o) => !o)}
        scaleTo={0.99}
        style={styles.header}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={summary ? `${title}. ${summary}` : title}
      >
        {icon ? <Icon name={icon} size={20} color={colors.inkSoft} /> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="bodyStrong">{title}</AppText>
          {summary && !open ? (
            <AppText variant="caption" color={colors.inkMuted} numberOfLines={1}>
              {summary}
            </AppText>
          ) : null}
        </View>
        <Icon name={open ? 'chevronUp' : 'chevronDown'} size={18} color={colors.inkFaint} />
      </PressableScale>
      {open ? (
        <Animated.View entering={fadeIn()} style={{ gap: spacing.sm }}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
});
