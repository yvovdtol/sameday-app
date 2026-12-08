import { memo } from 'react';
import { View, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import type { AvatarKind } from '@/domain/types';
import { colors } from '@/theme/tokens';

export const AVATAR_KINDS: AvatarKind[] = ['rainbow', 'sun', 'heart', 'star', 'moon', 'cloud', 'leaf', 'flower'];

const BACKGROUNDS: Record<AvatarKind, string> = {
  rainbow: colors.skySoft,
  sun: colors.ochreSoft,
  heart: colors.roseSoft,
  star: colors.terracottaSoft,
  moon: colors.plumSoft,
  cloud: colors.skySoft,
  leaf: colors.sageSoft,
  flower: colors.roseSoft,
};

export const avatarColor = (kind: AvatarKind): string =>
  ({
    rainbow: colors.sky,
    sun: colors.ochre,
    heart: colors.rose,
    star: colors.terracotta,
    moon: colors.plum,
    cloud: colors.sky,
    leaf: colors.sage,
    flower: colors.rose,
  })[kind];

function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

const STAR = starPath(32, 33, 17, 7.5);

function Glyph({ kind }: { kind: AvatarKind }) {
  switch (kind) {
    case 'rainbow':
      return (
        <G fill="none" strokeLinecap="round" strokeWidth={5}>
          <Path d="M13 43 A19 19 0 0 1 51 43" stroke={colors.terracotta} />
          <Path d="M20 43 A12 12 0 0 1 44 43" stroke={colors.ochre} />
          <Path d="M27 43 A5 5 0 0 1 37 43" stroke={colors.sage} />
        </G>
      );
    case 'sun':
      return (
        <G>
          <G stroke={colors.ochre} strokeWidth={3.2} strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (Math.PI / 4) * i;
              return (
                <Line
                  key={i}
                  x1={32 + 15 * Math.cos(a)}
                  y1={32 + 15 * Math.sin(a)}
                  x2={32 + 20 * Math.cos(a)}
                  y2={32 + 20 * Math.sin(a)}
                />
              );
            })}
          </G>
          <Circle cx={32} cy={32} r={10} fill={colors.ochre} />
        </G>
      );
    case 'heart':
      return (
        <Path
          d="M32 49 C15 38 12 26 20 20 C26 15.5 31 19 32 23 C33 19 38 15.5 44 20 C52 26 49 38 32 49 Z"
          fill={colors.rose}
        />
      );
    case 'star':
      return <Path d={STAR} fill={colors.terracotta} strokeLinejoin="round" stroke={colors.terracotta} strokeWidth={2} />;
    case 'moon':
      return <Path d="M37 15 A18 18 0 1 0 49 41 A14 14 0 1 1 37 15 Z" fill={colors.plum} />;
    case 'cloud':
      return (
        <Path
          d="M22 44 H44 A8.5 8.5 0 0 0 45.5 27.2 A12 12 0 0 0 23 27 A8.5 8.5 0 0 0 22 44 Z"
          fill={colors.sky}
        />
      );
    case 'leaf':
      return (
        <G>
          <Path d="M17 47 C17 27 29 17 48 17 C48 36 37 47 17 47 Z" fill={colors.sage} />
          <Path d="M19 45 L40 25" stroke={colors.sageSoft} strokeWidth={2.2} strokeLinecap="round" />
        </G>
      );
    case 'flower':
      return (
        <G>
          {Array.from({ length: 5 }, (_, i) => {
            const a = ((Math.PI * 2) / 5) * i - Math.PI / 2;
            return <Circle key={i} cx={32 + 9.5 * Math.cos(a)} cy={33 + 9.5 * Math.sin(a)} r={7.5} fill={colors.rose} />;
          })}
          <Circle cx={32} cy={33} r={6} fill={colors.ochre} />
        </G>
      );
  }
}

interface AvatarProps {
  kind: AvatarKind;
  size?: number;
  ring?: boolean;
  style?: ViewStyle;
}

export const Avatar = memo(function Avatar({ kind, size = 48, ring = false, style }: AvatarProps) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: BACKGROUNDS[kind],
          alignItems: 'center',
          justifyContent: 'center',
        },
        ring && { borderWidth: 2.5, borderColor: avatarColor(kind) },
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Svg width={size * 0.78} height={size * 0.78} viewBox="0 0 64 64">
        <Glyph kind={kind} />
      </Svg>
    </View>
  );
});
