import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'question'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'caption'
  | 'overline'
  | 'quote';

export const VARIANTS: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fonts.display, fontSize: 44, lineHeight: 50, letterSpacing: -0.8 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 37, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.display, fontSize: 21, lineHeight: 27, letterSpacing: -0.2 },
  question: { fontFamily: fonts.display, fontSize: 26, lineHeight: 34, letterSpacing: -0.3 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  overline: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11.5,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  quote: { fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 25 },
};

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
}

/**
 * Language of the interface, for capitals that follow the language's rules
 * (Turkish: i → İ). Set by the AppProvider; `textTransform` alone would give
 * "TARIH" instead of "TARİH".
 */
let upperLocale = 'en';
export function setTextLocale(locale: string) {
  upperLocale = locale;
}

export function AppText({ variant = 'body', color = colors.ink, align, style, children, ...rest }: AppTextProps) {
  const upper = variant === 'overline' && typeof children === 'string';
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[VARIANTS[variant], { color }, align ? { textAlign: align } : null, style]}
    >
      {upper ? children.toLocaleUpperCase(upperLocale) : children}
    </Text>
  );
}
