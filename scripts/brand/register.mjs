// Loader for the Brand Kit generator: lets Node read the app's TypeScript /
// TSX source directly, resolves the "@/" alias and swaps React Native for
// tiny stand-ins so pictograms, doodles and the logo render to plain SVG.
import { register } from 'node:module';
register('./hooks.mjs', import.meta.url);
