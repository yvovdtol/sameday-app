// react-native-svg → plain SVG elements for server rendering.
import { createElement as h } from 'react';
const clean = ({ accessibilityLabel, accessibilityRole, accessibilityElementsHidden, importantForAccessibility, pointerEvents, x, y, ...p }) =>
  x !== undefined || y !== undefined ? { ...p, transform: `translate(${x ?? 0} ${y ?? 0})` } : p;
const el = (tag) => ({ children, ...p }) => h(tag, clean(p), children);
const Svg = ({ children, ...p }) => h('svg', { xmlns: 'http://www.w3.org/2000/svg', ...clean(p) }, children);
export default Svg;
export { Svg };
export const G = el('g');
export const Path = el('path');
export const Circle = el('circle');
export const Rect = el('rect');
export const Ellipse = el('ellipse');
export const Line = el('line');
