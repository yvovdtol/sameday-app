/** Accent tones from the SameDay palette that an icon's colour spot may use. */
export type IconTone = 'terracotta' | 'ochre' | 'sage' | 'sky' | 'rose' | 'plum';

/**
 * One SameDay pictogram on a 24×24 grid.
 * - `s`: line work, drawn in ink with one consistent stroke weight
 * - `f`: shapes for the flat colour spot (duo variant), printed slightly off-register
 * - `d`: small solid details (eyes, dots) in the line colour
 */
export interface Glyph {
  tone: IconTone;
  s: string[];
  f?: string[];
  d?: string[];
}

export type GlyphSet = Record<string, Glyph>;
