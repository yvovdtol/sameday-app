import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export type IconName =
  | 'today'
  | 'book'
  | 'sliders'
  | 'chevronRight'
  | 'chevronLeft'
  | 'close'
  | 'plus'
  | 'minus'
  | 'check'
  | 'shuffle'
  | 'sparkle'
  | 'calendar'
  | 'arrowRight'
  | 'compare'
  | 'lock'
  | 'globe'
  | 'bell';

const PATHS: Record<IconName, string[]> = {
  today: ['M12 3v2', 'M12 19v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M3 12h2', 'M19 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  book: ['M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z', 'M5 20a1.5 1.5 0 0 0 1.5 1.5H19V18', 'M9 7.5h6'],
  sliders: ['M4 7h10', 'M18 7h2', 'M4 17h4', 'M12 17h8'],
  chevronRight: ['M9 5l7 7-7 7'],
  chevronLeft: ['M15 5l-7 7 7 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  shuffle: ['M4 7h3.5c2 0 3.2 1 4.3 2.7l1.4 2.6c1 1.7 2.3 2.7 4.3 2.7H20', 'M4 17h3.5c1.4 0 2.4-.5 3.2-1.4', 'M13.3 8.4c.8-.9 1.8-1.4 3.2-1.4H20', 'M17 4l3 3-3 3', 'M17 12l3 3-3 3'],
  sparkle: ['M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z'],
  calendar: ['M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  arrowRight: ['M5 12h14', 'M13 6l6 6-6 6'],
  compare: ['M8 4v16', 'M16 4v16', 'M3 8h5', 'M16 16h5', 'M3 16h5', 'M16 8h5'],
  lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  globe: ['M3 12h18', 'M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z'],
  bell: ['M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z', 'M10 21h4'],
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 22, color = colors.ink, strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'today' && <Circle cx={12} cy={12} r={4} stroke={color} strokeWidth={strokeWidth} />}
      {name === 'globe' && <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={strokeWidth} />}
      {name === 'sliders' && (
        <>
          <Circle cx={16} cy={7} r={2} stroke={color} strokeWidth={strokeWidth} />
          <Circle cx={10} cy={17} r={2} stroke={color} strokeWidth={strokeWidth} />
        </>
      )}
      {PATHS[name].map((d, i) => (
        <Path
          key={i}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={name === 'sparkle' ? color : 'none'}
        />
      ))}
    </Svg>
  );
}
