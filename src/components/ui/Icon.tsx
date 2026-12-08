import { SameDayIcon, type IconName, type IconTone } from '@/components/icons/SameDayIcon';
import { colors } from '@/theme/tokens';

export type { IconName } from '@/components/icons/SameDayIcon';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  variant?: 'line' | 'duo';
  tone?: IconTone;
}

/** Interface icon: the SameDay pictogram set, line variant by default. */
export function Icon({ name, size = 22, color = colors.ink, strokeWidth, variant = 'line', tone }: IconProps) {
  return <SameDayIcon name={name} size={size} color={color} strokeWidth={strokeWidth} variant={variant} tone={tone} />;
}
