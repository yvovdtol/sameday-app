import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Icon, PressableScale, type IconName } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { fadeIn, glide } from '@/theme/motion';
import { colors, shadows, spacing } from '@/theme/tokens';

const ICONS: Record<string, IconName> = { today: 'today', memories: 'book', family: 'family', settings: 'sliders' };

export default function TabsLayout() {
  const { data, t } = useApp();
  if (!data.onboarded) return <Redirect href="/" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="today" options={{ title: t('tabs.today') }} />
      <Tabs.Screen name="memories" options={{ title: t('tabs.memories') }} />
      <Tabs.Screen name="family" options={{ title: t('tabs.family') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  );
}

/** Calm floating tab bar. */
function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = descriptors[route.key].options.title ?? route.name;
          return (
            <Animated.View key={route.key} layout={glide()} style={{ flex: focused ? 2.2 : 1 }}>
            <PressableScale
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={[styles.item, focused && styles.itemActive]}
            >
              <Icon name={ICONS[route.name] ?? 'today'} size={20} color={focused ? colors.onAccent : colors.inkMuted} />
              {focused ? (
                <Animated.View entering={fadeIn(120)}>
                  <AppText variant="label" color={colors.onAccent} numberOfLines={1}>
                    {label}
                  </AppText>
                </Animated.View>
              ) : null}
            </PressableScale>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.background, paddingHorizontal: spacing.xl, paddingTop: spacing.xs },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 999,
    padding: 6,
    gap: 4,
    ...shadows.lifted,
  },
  item: {
    height: 48,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  itemActive: { backgroundColor: colors.ink, paddingHorizontal: 10 },
});
