import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';
import { circle, ellipse, flame, heart, line, sparkle, star } from './draw';
import { ICON_STROKE, toneColor } from './SameDayIcon';
import type { IconTone } from './types';

/**
 * Decorative SameDay doodles. They share the pictograms' language:
 * one ink line weight, round ends, gently bowed strokes and flat colour
 * spots printed slightly off-register. Drawn in their own pixel space, so a
 * doodle at its natural size has the same line weight as a 24px icon.
 */

const STROKE = ICON_STROKE;
const OFFSET = { x: 1, y: 1.2 };

interface DoodleProps {
  /** Scale factor relative to the doodle's natural size. */
  scale?: number;
  color?: string;
  tone?: IconTone;
  style?: StyleProp<ViewStyle>;
}

function Doodle({
  w,
  h,
  scale = 1,
  style,
  spots,
  children,
}: {
  w: number;
  h: number;
  scale?: number;
  style?: StyleProp<ViewStyle>;
  spots?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={style} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`}>
        {spots ? (
          <G x={OFFSET.x} y={OFFSET.y}>
            {spots}
          </G>
        ) : null}
        {children}
      </Svg>
    </View>
  );
}

const ink = (color: string, d: string, key?: string | number) => (
  <Path key={key} d={d} fill="none" stroke={color} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
);
const spot = (tone: IconTone, d: string, key?: string | number) => <Path key={key} d={d} fill={toneColor(tone)} />;
const solid = (color: string, d: string, key?: string | number) => <Path key={key} d={d} fill={color} />;

/** Wavy hand-drawn underline. */
export function Squiggle({ width = 120, color = colors.terracotta, style }: { width?: number; color?: string; style?: StyleProp<ViewStyle> }) {
  const waves = Math.max(2, Math.round(width / 14));
  const step = (width - 4) / waves;
  let d = `M2 7`;
  for (let i = 0; i < waves; i++) {
    const x = 2 + step * i;
    d += `Q${(x + step / 4).toFixed(1)} ${i % 2 ? 9.6 : 3.2} ${(x + step / 2).toFixed(1)} 6.4T${(x + step).toFixed(1)} ${i % 2 ? 6.6 : 7}`;
  }
  return (
    <Doodle w={width} h={12} style={style}>
      {ink(color, d)}
    </Doodle>
  );
}

/** A loose cluster of sparkles. */
export function SparkleCluster({ scale, color = colors.ink, tone = 'ochre', style }: DoodleProps) {
  return (
    <Doodle w={56} h={48} scale={scale} style={style} spots={spot(tone, sparkle(22, 26, 13))}>
      {ink(color, sparkle(22, 26, 13))}
      {ink(color, sparkle(45, 11, 6))}
      {ink(color, sparkle(46, 38, 3.5))}
      {solid(color, circle(8, 8, 1.4, 0))}
      {solid(color, circle(36, 44, 1.2, 0))}
    </Doodle>
  );
}

/** Sun rays peeking in from a corner. */
export function SunCorner({ scale, color = colors.ink, tone = 'ochre', style }: DoodleProps) {
  const rays = [10, 32, 54, 76].map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    return ink(color, line(64 - 26 * Math.cos(a), 26 * Math.sin(a), 64 - 38 * Math.cos(a), 38 * Math.sin(a), 0.6), i);
  });
  return (
    <Doodle w={64} h={64} scale={scale} style={style} spots={spot(tone, 'M64 0V20A20 20 0 0 1 44 0Z')}>
      {ink(color, 'M64 20A20 20 0 0 1 44 0')}
      {rays}
    </Doodle>
  );
}

/** A sprig of leaves on a curved stem. */
export function LeafSprig({ scale, color = colors.ink, tone = 'sage', style }: DoodleProps) {
  const leaf = (x: number, y: number, flip: number) =>
    `M${x} ${y}Q${x + 9 * flip} ${y - 2} ${x + 12 * flip} ${y - 10}Q${x + 2 * flip} ${y - 9} ${x} ${y}Z`;
  const leaves = [leaf(14, 52, -1), leaf(20, 40, 1), leaf(22, 28, -1), leaf(30, 18, 1)];
  return (
    <Doodle w={56} h={64} scale={scale} style={style} spots={leaves.map((d, i) => spot(tone, d, i))}>
      {ink(color, 'M10 62Q18 40 26 24Q31 14 40 6')}
      {leaves.map((d, i) => ink(color, d, i))}
    </Doodle>
  );
}

/** A dotted path that ends in a heart. */
export function HeartTrail({ scale, color = colors.ink, tone = 'rose', style }: DoodleProps) {
  const dots = Array.from({ length: 9 }, (_, i) => {
    const t = i / 9;
    const x = 4 + t * 86;
    const y = 30 - Math.sin(t * Math.PI * 1.2) * 16;
    return solid(color, circle(x, y, 1.3, 0), i);
  });
  return (
    <Doodle w={120} h={40} scale={scale} style={style} spots={spot(tone, heart(106, 18, 1.3))}>
      {dots}
      {ink(color, heart(106, 18, 1.3))}
    </Doodle>
  );
}

/** Small stars and dots scattered across a strip. */
export function StarScatter({ scale, color = colors.ink, tone = 'ochre', style }: DoodleProps) {
  return (
    <Doodle w={96} h={40} scale={scale} style={style} spots={[spot(tone, star(18, 22, 9), 'a'), spot(tone, star(70, 14, 6), 'b')]}>
      {ink(color, star(18, 22, 9))}
      {ink(color, star(70, 14, 6))}
      {ink(color, sparkle(46, 30, 4))}
      {ink(color, sparkle(88, 32, 3))}
      {solid(color, circle(40, 8, 1.3, 0))}
      {solid(color, circle(58, 34, 1.1, 0))}
      {solid(color, circle(4, 36, 1.1, 0))}
    </Doodle>
  );
}

/** Loose loop scribble. */
export function Swirl({ scale, color = colors.terracotta, style }: DoodleProps) {
  return (
    <Doodle w={64} h={32} scale={scale} style={style}>
      {ink(color, 'M3 24Q14 26 20 18Q25 10 19 8Q13 7 15 16Q18 26 30 22Q40 18 44 12Q47 8 52 10Q58 12 61 6')}
    </Doodle>
  );
}

/** Soft cloud with a little moon: for evenings and empty states. */
export function EveningCloud({ scale, color = colors.ink, tone = 'sky', style }: DoodleProps) {
  const c = 'M18 36H58Q68 36 68 28Q68 20 59 19.5Q57 8 44 8Q34 8 31 17Q20 16.5 18 24Q11 25 11 30Q11 36 18 36Z';
  return (
    <Doodle w={88} h={44} scale={scale} style={style} spots={[spot(tone, c, 'c'), spot('plum', 'M80 6A7 7 0 1 0 84 17A5.5 5.5 0 1 1 80 6Z', 'm')]}>
      {ink(color, c)}
      {ink(color, 'M80 6A7 7 0 1 0 84 17A5.5 5.5 0 1 1 80 6Z')}
    </Doodle>
  );
}

/**
 * The SameDay table scene: a round table seen from above with the family
 * around it, plates and a candle. The brand's signature illustration.
 */
export function TableScene({ scale, color = colors.ink, style }: DoodleProps) {
  const seats: { a: number; tone: IconTone }[] = [
    { a: -90, tone: 'terracotta' },
    { a: -18, tone: 'ochre' },
    { a: 54, tone: 'sage' },
    { a: 126, tone: 'sky' },
    { a: 198, tone: 'rose' },
  ];
  const at = (deg: number, r: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [100 + r * Math.cos(a), 64 + r * 0.62 * Math.sin(a)];
  };
  const table = ellipse(100, 64, 58, 36, 0.02);
  return (
    <Doodle
      w={200}
      h={128}
      scale={scale}
      style={style}
      spots={[
        spot('ochre', table, 't'),
        ...seats.map((s, i) => {
          const [x, y] = at(s.a, 74);
          return spot(s.tone, circle(x, y, 9), `s${i}`);
        }),
        spot('terracotta', flame(100, 60, 10), 'fl'),
      ]}
    >
      {ink(color, table)}
      {seats.map((s, i) => {
        const [x, y] = at(s.a, 74);
        const [px, py] = at(s.a, 40);
        return (
          <G key={i}>
            {ink(color, circle(x, y, 9))}
            {ink(color, ellipse(px, py, 7, 4.6))}
            {ink(color, ellipse(px, py, 3.2, 2))}
          </G>
        );
      })}
      {ink(color, flame(100, 60, 10))}
      {ink(color, line(94, 64, 106, 64, 0.1))}
    </Doodle>
  );
}

export const DOODLES = {
  Squiggle,
  SparkleCluster,
  SunCorner,
  LeafSprig,
  HeartTrail,
  StarScatter,
  Swirl,
  EveningCloud,
  TableScene,
};
