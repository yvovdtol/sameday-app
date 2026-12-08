/**
 * Drawing helpers for the SameDay icon set.
 *
 * Every icon lives on a 24×24 grid. The helpers add a subtle, deterministic
 * hand-drawn quality: straight lines bow very slightly, circles are never
 * perfectly round. Because the irregularity is computed (not random), each
 * icon looks identical on every device and every render.
 */

type Pt = readonly [number, number];

const n = (v: number) => Number(v.toFixed(2));

/** Control point for a gently bowed segment from a to b. */
function bow(a: Pt, b: Pt, amount: number): Pt {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const k = amount * Math.min(1, len / 10);
  return [(a[0] + b[0]) / 2 + (-dy / len) * k, (a[1] + b[1]) / 2 + (dx / len) * k];
}

/** A line with a barely visible hand-drawn bow. */
export function line(x1: number, y1: number, x2: number, y2: number, bend = 0.35): string {
  const c = bow([x1, y1], [x2, y2], bend);
  return `M${n(x1)} ${n(y1)}Q${n(c[0])} ${n(c[1])} ${n(x2)} ${n(y2)}`;
}

/** Polyline / polygon whose segments alternate their bow, like a pen stroke. */
export function poly(points: Pt[], closed = false, bend = 0.3): string {
  const pts = closed ? [...points, points[0]] : points;
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const c = bow(pts[i - 1], pts[i], i % 2 === 0 ? bend : -bend);
    d += `Q${n(c[0])} ${n(c[1])} ${n(pts[i][0])} ${n(pts[i][1])}`;
  }
  return closed ? `${d}Z` : d;
}

/** A slightly imperfect circle (four cubic arcs with varying radii). */
export function circle(cx: number, cy: number, r: number, wobble = 0.035): string {
  return ellipse(cx, cy, r, r, wobble);
}

export function ellipse(cx: number, cy: number, rx: number, ry: number, wobble = 0.03): string {
  const k = 0.5523;
  const right = rx * (1 + wobble);
  const bottom = ry * (1 - wobble * 0.6);
  const left = rx * (1 + wobble * 0.4);
  const top = ry * (1 - wobble);
  return [
    `M${n(cx + right)} ${n(cy)}`,
    `C${n(cx + right)} ${n(cy + k * bottom)} ${n(cx + k * right)} ${n(cy + bottom)} ${n(cx)} ${n(cy + bottom)}`,
    `C${n(cx - k * left)} ${n(cy + bottom)} ${n(cx - left)} ${n(cy + k * bottom)} ${n(cx - left)} ${n(cy)}`,
    `C${n(cx - left)} ${n(cy - k * top)} ${n(cx - k * left)} ${n(cy - top)} ${n(cx)} ${n(cy - top)}`,
    `C${n(cx + k * right)} ${n(cy - top)} ${n(cx + right)} ${n(cy - k * bottom)} ${n(cx + right)} ${n(cy)}Z`,
  ].join('');
}

/** Rounded rectangle with soft (quadratic) corners. */
export function rect(x: number, y: number, w: number, h: number, r = 2.5): string {
  const R = Math.min(r, w / 2, h / 2);
  return (
    `M${n(x + R)} ${n(y)}H${n(x + w - R)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + R)}` +
    `V${n(y + h - R)}Q${n(x + w)} ${n(y + h)} ${n(x + w - R)} ${n(y + h)}` +
    `H${n(x + R)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - R)}V${n(y + R)}Q${n(x)} ${n(y)} ${n(x + R)} ${n(y)}Z`
  );
}

/** Circular arc between two angles (degrees, 0 = right, clockwise). */
export function arc(cx: number, cy: number, r: number, from: number, to: number): string {
  const rad = (a: number) => (a * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(from));
  const y1 = cy + r * Math.sin(rad(from));
  const x2 = cx + r * Math.cos(rad(to));
  const y2 = cy + r * Math.sin(rad(to));
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const sweep = to > from ? 1 : 0;
  return `M${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 ${large} ${sweep} ${n(x2)} ${n(y2)}`;
}

/** Soft five-pointed star with rounded points. */
export function star(cx: number, cy: number, outer: number, inner = outer * 0.48): string {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return poly(pts, true, 0.25);
}

/** Small heart, centred on (cx, cy). */
export function heart(cx: number, cy: number, s = 1): string {
  const p = (x: number, y: number) => `${n(cx + x * s)} ${n(cy + y * s)}`;
  return (
    `M${p(0, 7)}Q${p(-8, 2)} ${p(-8, -2.5)}Q${p(-8, -6.5)} ${p(-4, -6.5)}Q${p(-1.4, -6.5)} ${p(0, -4)}` +
    `Q${p(1.4, -6.5)} ${p(4, -6.5)}Q${p(8, -6.5)} ${p(8, -2.5)}Q${p(8, 2)} ${p(0, 7)}Z`
  );
}

/** Four-pointed sparkle. */
export function sparkle(cx: number, cy: number, r: number): string {
  const q = r * 0.16;
  const p = (x: number, y: number) => `${n(cx + x)} ${n(cy + y)}`;
  return `M${p(0, -r)}Q${p(q, -q)} ${p(r, 0)}Q${p(q, q)} ${p(0, r)}Q${p(-q, q)} ${p(-r, 0)}Q${p(-q, -q)} ${p(0, -r)}Z`;
}

/** Teardrop flame pointing up, base at (cx, cy). */
export function flame(cx: number, cy: number, h = 4): string {
  const w = h * 0.45;
  return `M${n(cx)} ${n(cy)}Q${n(cx - w * 1.4)} ${n(cy - h * 0.45)} ${n(cx)} ${n(cy - h)}Q${n(cx + w * 1.4)} ${n(cy - h * 0.45)} ${n(cx)} ${n(cy)}Z`;
}

/** Cloud silhouette; (cx, base) is the middle of the flat underside. */
export function cloud(cx: number, base: number, s = 1): string {
  const p = (x: number, y: number) => `${n(cx + x * s)} ${n(base + y * s)}`;
  return (
    `M${p(-5, 0)}H${p(5, 0).split(' ')[0]}` +
    `Q${p(8.5, 0)} ${p(8.5, -3.2)}Q${p(8.5, -6.2)} ${p(5.4, -6.4)}` +
    `Q${p(4.6, -11)} ${p(0.2, -11)}Q${p(-3.6, -11)} ${p(-4.6, -7.2)}` +
    `Q${p(-8.5, -6.8)} ${p(-8.5, -3.4)}Q${p(-8.5, 0)} ${p(-5, 0)}Z`
  );
}

/** Face outline helpers share one geometry so all moods match. */
export const FACE = circle(12, 12, 8.6);
export const CHEEKS = [ellipse(7.3, 14, 1.6, 1.05, 0), ellipse(16.7, 14, 1.6, 1.05, 0)];
