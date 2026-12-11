// Minimal React Native stand-in: layout wrappers disappear, only SVG remains.
import { createElement as h, Fragment } from 'react';
const pass = ({ children }) => h(Fragment, null, children);
export const View = pass;
export const Text = pass;
export const Pressable = pass;
export const StyleSheet = { create: (s) => s, flatten: (s) => s, hairlineWidth: 1 };
export const Platform = { OS: 'web', select: (o) => o.web ?? o.default };
export const PixelRatio = { get: () => 1 };
export default { View, Text, StyleSheet, Platform };
