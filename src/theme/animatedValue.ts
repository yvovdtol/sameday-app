/**
 * Numbers inside animated text values, such as a colour or an angle.
 *
 * JavaScript writes very small numbers as `6.6e-8`. An animation passes
 * through such values right at its start or end, and Reanimated does not
 * accept them in a colour: it throws on the UI thread, which stops the whole
 * app (white screen on Android, closed app on iPhone). Always build such a
 * value with these helpers, never with a bare `${value}`.
 */
export function plainNumber(value: number) {
  'worklet';
  return Math.round(value * 1000) / 1000;
}

/** A colour from red, green, blue (0–255) and an animated opacity (0–1). */
export function rgba(red: number, green: number, blue: number, opacity: number) {
  'worklet';
  return `rgba(${red}, ${green}, ${blue}, ${plainNumber(Math.min(1, Math.max(0, opacity)))})`;
}
