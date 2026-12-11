import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { logoColors, type LogoScheme } from '@/theme/tokens';
import { SLOGAN, WORDMARK } from './logo/outlines';

/**
 * The approved SameDay logo: four family members around a round table, with a
 * heart in the middle for connection, the wordmark "SameDay" with a terracotta
 * dot, and the slogan. Everything is drawn from exact geometry, so every size
 * and variant (colour, dark, mono, app icon) comes from this one file.
 *
 * Mark units: the table sits at the origin, the mark spans ±MARK_EXTENT.
 */
export const MARK = {
  table: 149,
  gap: 12, // the cream air between table, arms and heads
  shoulderInner: 161,
  shoulderOuter: 200,
  shoulderEndInner: 30, // degrees: the arms reach along the table…
  shoulderEndOuter: 21, // …and slope back at the outside, like a crescent
  rounding: 5,
  cornerRadius: 12, // soft ends of the arms
  headDistance: 242,
  headRadius: 54,
  arcRadius: 222,
  arcWidth: 34,
  arcFrom: 28, // degrees from the vertical, per quadrant
  arcTo: 62,
} as const;
export const MARK_EXTENT = MARK.headDistance + MARK.headRadius; // 296
/** Clear space around any logo: the diameter of one head. */
export const LOGO_CLEAR_SPACE = MARK.headRadius * 2;

const f = (n: number) => Number(n.toFixed(2));
const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [f(r * Math.sin(a)), f(-r * Math.cos(a))] as const;
};
const circlePath = (r: number, cx = 0, cy = 0) =>
  `M${f(cx - r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx + r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;

/** Upper shoulder (arms around the table), inset by `rounding` and stroked round. */
function shoulderPath() {
  const k = MARK.rounding;
  const rin = MARK.shoulderInner + k;
  const rout = MARK.shoulderOuter - k;
  const rh = MARK.headRadius + MARK.gap + k;
  const d = MARK.headDistance;
  const yi = (rh * rh - rout * rout - d * d) / (2 * d);
  const xi = Math.sqrt(rout * rout - yi * yi);
  const A = polar(rin, -MARK.shoulderEndInner);
  const B = polar(rout, -MARK.shoulderEndOuter);
  const C = polar(rout, MARK.shoulderEndOuter);
  const E = polar(rin, MARK.shoulderEndInner);
  // Soft corners at the ends: a quadratic curve through each corner.
  const rc = MARK.cornerRadius;
  const toward = (p: readonly number[], q: readonly number[]) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return `${f(p[0] + ((q[0] - p[0]) * rc) / len)} ${f(p[1] + ((q[1] - p[1]) * rc) / len)}`;
  };
  const deg = (r: number) => (rc / r) * (180 / Math.PI);
  const pt = (p: readonly number[]) => `${p[0]} ${p[1]}`;
  return (
    `M${toward(A, B)}L${toward(B, A)}Q${pt(B)} ${pt(polar(rout, -MARK.shoulderEndOuter + deg(rout)))}` +
    `A${rout} ${rout} 0 0 1 ${f(-xi)} ${f(yi)}A${rh} ${rh} 0 0 0 ${f(xi)} ${f(yi)}` +
    `A${rout} ${rout} 0 0 1 ${pt(polar(rout, MARK.shoulderEndOuter - deg(rout)))}Q${pt(C)} ${toward(C, E)}` +
    `L${toward(E, C)}Q${pt(E)} ${pt(polar(rin, MARK.shoulderEndInner - deg(rin)))}` +
    `A${rin} ${rin} 0 0 0 ${pt(polar(rin, -MARK.shoulderEndInner + deg(rin)))}Q${pt(A)} ${toward(A, B)}Z`
  );
}

/** Soft heart, 160 units wide, centred slightly low on the table. */
function heartPath() {
  const s = 80;
  const dy = 6;
  const pts = [
    [0, -0.42],
    [-0.12, -0.66], [-0.42, -0.78], [-0.68, -0.66],
    [-0.98, -0.52], [-1.02, -0.12], [-0.8, 0.12],
    [-0.58, 0.38], [-0.22, 0.62], [-0.07, 0.78],
  ].map(([x, y]) => [f(x * s), f(y * s + dy)]);
  const m = (p: number[]) => `${-p[0]} ${p[1]}`;
  const [p0, c1, c2, p1, c3, c4, p2, c5, c6, p3] = pts;
  const tip = `Q0 ${f(0.86 * s + dy)} ${m(p3)}`;
  return (
    `M${p0[0]} ${p0[1]}C${c1.join(' ')} ${c2.join(' ')} ${p1.join(' ')}C${c3.join(' ')} ${c4.join(' ')} ${p2.join(' ')}` +
    `C${c5.join(' ')} ${c6.join(' ')} ${p3.join(' ')}${tip}` +
    `C${m(c6)} ${m(c5)} ${m(p2)}C${m(c4)} ${m(c3)} ${m(p1)}C${m(c2)} ${m(c1)} ${m(p0)}Z`
  );
}

const ARC_ANGLES = [0, 90, 180, 270];
const SHOULDER = shoulderPath();
const HEART = heartPath();
/** Table with the heart cut out (even-odd), so the heart stays see-through in mono and transparent variants. */
const TABLE_WITH_HEART = circlePath(MARK.table) + HEART;
const ARCS = ARC_ANGLES.map((q) => {
  const [x1, y1] = polar(MARK.arcRadius, q + MARK.arcFrom);
  const [x2, y2] = polar(MARK.arcRadius, q + MARK.arcTo);
  return `M${x1} ${y1}A${MARK.arcRadius} ${MARK.arcRadius} 0 0 1 ${x2} ${y2}`;
}).join('');

export type LogoPalette = {
  figure: string;
  table: string;
  heart: string | null;
  wordmark: string;
  dot: string;
  slogan: string;
};

/** Colours for a variant: a scheme, or one flat colour for the monochrome logo. */
export function logoPalette(scheme: LogoScheme = 'light', mono?: string): LogoPalette {
  if (mono) return { figure: mono, table: mono, heart: null, wordmark: mono, dot: mono, slogan: mono };
  const c = logoColors[scheme];
  return { figure: c.figure, table: c.table, heart: c.heart, wordmark: c.wordmark, dot: c.dot, slogan: c.slogan };
}

/** The mark's shapes in mark units, centred on the origin. */
export function MarkShapes({ palette, transform }: { palette: LogoPalette; transform?: string }) {
  return (
    <G transform={transform}>
      <Path d={ARCS} stroke={palette.table} strokeWidth={MARK.arcWidth} strokeLinecap="round" fill="none" />
      <Path d={TABLE_WITH_HEART} fill={palette.table} fillRule="evenodd" />
      {palette.heart ? <Path d={HEART} fill={palette.heart} /> : null}
      {ARC_ANGLES.map((q) => (
        <G key={q} transform={q ? `rotate(${q})` : undefined}>
          <Path
            d={SHOULDER}
            fill={palette.figure}
            stroke={palette.figure}
            strokeWidth={MARK.rounding * 2}
            strokeLinejoin="round"
          />
          <Circle cx={0} cy={-MARK.headDistance} r={MARK.headRadius} fill={palette.figure} />
        </G>
      ))}
    </G>
  );
}

// ------------------------------------------------------------------ wordmark
const CAP = WORDMARK.capHeight;
/** The dot: a third of the cap height, resting on the baseline after the y. */
export const DOT = { r: f(CAP * 0.16), gap: 70 } as const;
const DOT_CX = WORDMARK.bounds[2] + DOT.gap + DOT.r;
const WORD_LEFT = WORDMARK.bounds[0];
const WORD_RIGHT = DOT_CX + DOT.r;
/** Width of "SameDay." in font units, from the S to the end of the dot. */
export const WORD_WIDTH = WORD_RIGHT - WORD_LEFT;

/** "SameDay" + terracotta dot, in font units; x = 0 is the left edge of the S, y = 0 the baseline. */
export function WordShapes({ palette, transform }: { palette: LogoPalette; transform?: string }) {
  return (
    <G transform={transform}>
      <G transform={`translate(${-WORD_LEFT} 0)`}>
        <Path d={WORDMARK.d} fill={palette.wordmark} />
        <Circle cx={DOT_CX} cy={-DOT.r} r={DOT.r} fill={palette.dot} />
      </G>
    </G>
  );
}

const SLOGAN_LEFT = SLOGAN.bounds[0];
const SLOGAN_WIDTH = SLOGAN.bounds[2] - SLOGAN.bounds[0];

// ------------------------------------------------------------------ lockups
export type LogoLayout = 'stacked' | 'stackedSlogan' | 'horizontal';

type Box = { x: number; y: number; w: number; h: number };

/** Geometry of a lockup in mark units (the mark is 592 units across). */
export function lockupGeometry(layout: LogoLayout) {
  const M = MARK_EXTENT * 2;
  if (layout === 'horizontal') {
    const sw = (0.38 * M) / CAP;
    const gap = 0.22 * M;
    const wordX = MARK_EXTENT + gap;
    const baseline = (CAP * sw) / 2;
    const box: Box = { x: -MARK_EXTENT, y: -MARK_EXTENT, w: M + gap + WORD_WIDTH * sw, h: M };
    return { sw, word: `translate(${f(wordX)} ${f(baseline)}) scale(${f(sw * 1000) / 1000})`, slogan: null, box };
  }
  const width = 1.55 * M;
  const sw = width / WORD_WIDTH;
  const wordTop = MARK_EXTENT + 0.055 * M;
  const baseline = wordTop - WORDMARK.bounds[1] * sw;
  const word = `translate(${f(-width / 2)} ${f(baseline)}) scale(${f(sw * 10000) / 10000})`;
  if (layout === 'stacked') {
    const bottom = baseline + WORDMARK.bounds[3] * sw;
    return { sw, word, slogan: null, box: { x: -width / 2, y: -MARK_EXTENT, w: width, h: bottom + MARK_EXTENT } };
  }
  const ss = width / SLOGAN_WIDTH;
  const sloganBaseline = baseline + 0.195 * M;
  const slogan = `translate(${f(-width / 2 - SLOGAN_LEFT * ss)} ${f(sloganBaseline)}) scale(${f(ss * 100000) / 100000})`;
  const bottom = sloganBaseline + SLOGAN.bounds[3] * ss;
  return { sw, word, slogan, box: { x: -width / 2, y: -MARK_EXTENT, w: width, h: bottom + MARK_EXTENT } };
}

type CommonProps = {
  scheme?: LogoScheme;
  /** One flat colour for a monochrome logo; the heart becomes see-through. */
  mono?: string;
  /** Fill colour behind the logo; leave out for a transparent background. */
  background?: string;
  /** Clear space around the logo, as a multiple of LOGO_CLEAR_SPACE (default 0). */
  clearSpace?: number;
};

const viewBox = (b: Box, pad: number) => `${f(b.x - pad)} ${f(b.y - pad)} ${f(b.w + pad * 2)} ${f(b.h + pad * 2)}`;

/** The mark on its own. `size` is the width and height in points. */
export function LogoMark({
  size = 96,
  scheme = 'light',
  mono,
  background,
  clearSpace = 0,
  shape = 'square',
  markScale = 1,
}: CommonProps & {
  size?: number;
  /** Background shape: a square (app icons) or a circle (profile photos). */
  shape?: 'square' | 'circle';
  /** Scale of the mark within the canvas, e.g. 0.62 for an app icon. Overrides clearSpace. */
  markScale?: number;
}) {
  const palette = logoPalette(scheme, mono);
  const half = markScale !== 1 ? MARK_EXTENT / markScale : MARK_EXTENT + clearSpace * LOGO_CLEAR_SPACE;
  return (
    <Svg width={size} height={size} viewBox={`${f(-half)} ${f(-half)} ${f(half * 2)} ${f(half * 2)}`} accessibilityLabel="SameDay">
      {background ? (
        shape === 'circle' ? (
          <Circle cx={0} cy={0} r={f(half)} fill={background} />
        ) : (
          <Rect x={f(-half)} y={f(-half)} width={f(half * 2)} height={f(half * 2)} fill={background} />
        )
      ) : null}
      <MarkShapes palette={palette} />
    </Svg>
  );
}

/** Mark with the name (and optionally the slogan). `width` sets the size; the height follows. */
export function LogoLockup({
  width = 240,
  layout = 'stackedSlogan',
  scheme = 'light',
  mono,
  background,
  clearSpace = 0,
}: CommonProps & { width?: number; layout?: LogoLayout }) {
  const palette = logoPalette(scheme, mono);
  const g = lockupGeometry(layout);
  const pad = clearSpace * LOGO_CLEAR_SPACE;
  const height = (width * (g.box.h + pad * 2)) / (g.box.w + pad * 2);
  return (
    <Svg width={width} height={f(height)} viewBox={viewBox(g.box, pad)} accessibilityLabel="SameDay">
      {background ? (
        <Rect x={f(g.box.x - pad)} y={f(g.box.y - pad)} width={f(g.box.w + pad * 2)} height={f(g.box.h + pad * 2)} fill={background} />
      ) : null}
      <MarkShapes palette={palette} />
      <WordShapes palette={palette} transform={g.word} />
      {g.slogan ? <Path d={SLOGAN.d} fill={palette.slogan} transform={g.slogan} /> : null}
    </Svg>
  );
}

/** The wordmark "SameDay." alone. `size` is the equivalent font size in points. */
export function Wordmark({ size = 40, scheme = 'light', mono }: { size?: number; scheme?: LogoScheme; mono?: string }) {
  const palette = logoPalette(scheme, mono);
  const s = size / WORDMARK.unitsPerEm;
  const top = WORDMARK.bounds[1];
  const h = WORDMARK.bounds[3] - top;
  return (
    <View accessibilityRole="header" accessibilityLabel="SameDay">
      <Svg width={f(WORD_WIDTH * s)} height={f(h * s)} viewBox={`0 ${top} ${f(WORD_WIDTH)} ${h}`}>
        <WordShapes palette={palette} />
      </Svg>
    </View>
  );
}
