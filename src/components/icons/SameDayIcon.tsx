import { memo } from 'react';
import Svg, { G, Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';
import { interfaceGlyphs } from './glyphs/interface';
import { momentGlyphs } from './glyphs/moments';
import { moodGlyphs } from './glyphs/moods';
import { natureGlyphs } from './glyphs/nature';
import { occasionGlyphs } from './glyphs/occasions';
import { playGlyphs } from './glyphs/play';
import { tableGlyphs } from './glyphs/table';
import type { Glyph, IconTone } from './types';

export type { IconTone } from './types';

/** All SameDay pictograms, grouped for documentation. */
export const ICON_GROUPS = {
  interface: interfaceGlyphs,
  moods: moodGlyphs,
  table: tableGlyphs,
  nature: natureGlyphs,
  play: playGlyphs,
  occasions: occasionGlyphs,
  moments: momentGlyphs,
} as const;

const GLYPHS = {
  ...interfaceGlyphs,
  ...moodGlyphs,
  ...tableGlyphs,
  ...natureGlyphs,
  ...playGlyphs,
  ...occasionGlyphs,
  ...momentGlyphs,
};

export type IconName = keyof typeof GLYPHS;
export type IconGroup = keyof typeof ICON_GROUPS;
export const ICON_NAMES = Object.keys(GLYPHS) as IconName[];

/** Line weight on the 24-unit grid; identical for every icon. */
export const ICON_STROKE = 1.6;
/** Off-register offset of the colour spot: the subtle hand-printed look. */
const SPOT_OFFSET = { x: 0.7, y: 0.8 };

/** Mix two hex colours (amount = share of `a`). */
function mix(a: string, b: string, amount: number): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) => Math.round(ch(a, i) * amount + ch(b, i) * (1 - amount)));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Colour spot tones: the SameDay accents, softened towards the cream surface
 * so pictograms stay calm next to text. Flat colours, never gradients.
 */
export const SPOT_TONES: Record<IconTone, string> = {
  terracotta: mix(colors.terracotta, colors.surface, 0.72),
  ochre: mix(colors.ochre, colors.surface, 0.7),
  sage: mix(colors.sage, colors.surface, 0.7),
  sky: mix(colors.sky, colors.surface, 0.66),
  rose: mix(colors.rose, colors.surface, 0.8),
  plum: mix(colors.plum, colors.surface, 0.66),
};

export const toneColor = (tone: IconTone): string => SPOT_TONES[tone];

/** The colour spot tone a pictogram was designed with. */
export const toneOf = (name: IconName): IconTone => GLYPHS[name].tone as IconTone;

export interface SameDayIconProps {
  name: IconName;
  size?: number;
  /**
   * line: single colour, for interface use (tab bar, buttons, rows).
   * duo: ink line with a flat colour spot, for illustrative use.
   */
  variant?: 'line' | 'duo';
  /** Line colour. Defaults to ink. */
  color?: string;
  /** Override the colour spot's tone (duo only). */
  tone?: IconTone;
  strokeWidth?: number;
  accessibilityLabel?: string;
}

export const SameDayIcon = memo(function SameDayIcon({
  name,
  size = 24,
  variant = 'line',
  color = colors.ink,
  tone,
  strokeWidth = ICON_STROKE,
  accessibilityLabel,
}: SameDayIconProps) {
  const glyph: Glyph | undefined = GLYPHS[name];
  if (!glyph) return null;
  const spot = toneColor(tone ?? glyph.tone);

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      {...(accessibilityLabel ? { accessibilityLabel, accessibilityRole: 'image' as const } : null)}
    >
      {variant === 'duo' && glyph.f ? (
        <G x={SPOT_OFFSET.x} y={SPOT_OFFSET.y}>
          {glyph.f.map((d, i) => (
            <Path key={`f${i}`} d={d} fill={spot} />
          ))}
        </G>
      ) : null}
      <G fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {glyph.s.map((d, i) => (
          <Path key={`s${i}`} d={d} />
        ))}
      </G>
      {glyph.d?.map((d, i) => <Path key={`d${i}`} d={d} fill={color} />)}
    </Svg>
  );
});
