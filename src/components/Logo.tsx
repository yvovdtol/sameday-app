import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';
import { AppText } from './ui/AppText';

/**
 * The SameDay mark: a round table seen from above, with the family around it
 * and a soft sunset arc – the same table, evening after evening.
 */
export function LogoMark({ size = 96 }: { size?: number }) {
  const seats = [colors.terracotta, colors.ochre, colors.sage, colors.sky, colors.rose];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="SameDay">
      <Circle cx={50} cy={50} r={46} fill={colors.surface} />
      <Circle cx={50} cy={50} r={22} fill={colors.backgroundDeep} />
      <Path d="M36 54 A14 14 0 0 1 64 54" stroke={colors.terracotta} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M32 59 H68" stroke={colors.inkSoft} strokeWidth={2.5} strokeLinecap="round" />
      {seats.map((c, i) => {
        const a = -Math.PI / 2 + ((Math.PI * 2) / seats.length) * i;
        return <Circle key={i} cx={50 + 34 * Math.cos(a)} cy={50 + 34 * Math.sin(a)} r={6} fill={c} />;
      })}
    </Svg>
  );
}

export function Wordmark({ size = 40, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <View accessibilityRole="header">
      <AppText variant="display" color={color} style={{ fontSize: size, lineHeight: size * 1.15 }}>
        SameDay
      </AppText>
    </View>
  );
}
