/**
 * SameDay design tokens.
 * Warm, calm and premium: cream surfaces, soft natural accents, generous radii.
 */

export const colors = {
  // Surfaces
  background: '#F6EFE4', // cream
  backgroundDeep: '#EFE5D6',
  surface: '#FFFBF5',
  surfaceMuted: '#FAF4EB',
  line: '#E7DCCC',
  lineStrong: '#D8CAB6',

  // Text
  ink: '#2C2622',
  inkSoft: '#5B514A',
  inkMuted: '#74695F', // ≥ 4.5:1 on cream
  inkFaint: '#9A8E82', // placeholders and quiet details
  onAccent: '#FFFBF5',

  // Natural accents
  terracotta: '#C47A5A',
  terracottaSoft: '#F1DDD2',
  sage: '#7F9A7A',
  sageSoft: '#DFE8DA',
  ochre: '#D4A24C',
  ochreSoft: '#F5E6C6',
  sky: '#7D9AB2',
  skySoft: '#DCE6EE',
  rose: '#D49A93',
  roseSoft: '#F4E0DC',
  plum: '#8E7393',
  plumSoft: '#E8DEEA',

  danger: '#B5584A',
  overlay: 'rgba(44, 38, 34, 0.35)',
} as const;

export type ColorName = keyof typeof colors;

/**
 * Logo colours. The approved logo uses a warm olive family that sits next to
 * the app's sage; the dot after "SameDay" is always the app's terracotta.
 * Flat colours only – no gradients. See brand/README.md for the usage rules.
 */
export const logoColors = {
  /** Colour logo on light backgrounds (cream, white). */
  light: {
    figure: '#5D6A4C', // the four family members
    table: '#A3AD88', // table and the arms of the chairs
    heart: '#FBEEDD',
    wordmark: '#434C36',
    dot: colors.terracotta,
    slogan: '#626B51',
    background: colors.background,
  },
  /** Colour logo on dark backgrounds (ink, deep olive, dark photos). */
  dark: {
    figure: '#C6CEAE',
    table: '#8C9872',
    heart: '#FBEEDD',
    wordmark: colors.background,
    dot: colors.terracotta,
    slogan: '#CDD3BA',
    background: '#2F3427',
  },
} as const;

export type LogoScheme = keyof typeof logoColors;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const fonts = {
  display: 'Fraunces_500Medium',
  displayItalic: 'Fraunces_400Regular_Italic',
  displayBold: 'Fraunces_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

export const shadows = {
  soft: {
    shadowColor: '#5B4632',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  lifted: {
    shadowColor: '#5B4632',
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
} as const;

export const theme = { colors, spacing, radii, fonts, shadows };
export type Theme = typeof theme;
