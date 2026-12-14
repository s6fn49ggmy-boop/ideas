import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

// Line icons traced from design/imp-demo.html.
export type IconName =
  | 'globe' | 'feed' | 'plus' | 'chats' | 'search' | 'findPeople' | 'bell' | 'back'
  | 'menu' | 'more' | 'check' | 'mail' | 'arrowLeft' | 'arrowRight' | 'camera' | 'close' | 'verified';

const FILLED: IconName[] = ['bell', 'findPeople', 'verified'];

export function Icon({ name, size = 24, color = colors.text, strokeWidth = 1.8 }: {
  name: IconName; size?: number; color?: string; strokeWidth?: number;
}) {
  const filled = FILLED.includes(name);
  const common = filled
    ? { fill: color }
    : { fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  // The View keeps the icon above blur layers on web (positioned siblings paint on top).
  return (
    <View pointerEvents="none" style={{ width: size, height: size }}>
    <Svg width={size} height={size} viewBox="0 0 24 24" {...common}>
      {name === 'globe' && (
        <>
          <Circle cx={12} cy={12} r={6.5} />
          <Ellipse cx={12} cy={12} rx={10.5} ry={3.6} transform="rotate(-24 12 12)" />
        </>
      )}
      {name === 'feed' && (
        <>
          <Rect x={4} y={6.5} width={16} height={14} rx={3.5} />
          <Path d="M7 3.5h10" />
        </>
      )}
      {name === 'plus' && <Path d="M12 6v12M6 12h12" />}
      {name === 'chats' && (
        <>
          <Path d="M3.5 10.5a6.5 6 0 0113 0 6.5 6 0 01-6.5 6c-1 0-2-.2-2.8-.6L3.5 17l.9-3.1a5.6 5.6 0 01-.9-3.4z" />
          <Path d="M16.8 8.6A5.5 5 0 0120.5 13a5 5 0 01-.8 2.7l.8 2.8-3-.9a6 6 0 01-5.4.4" />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx={11} cy={11} r={6.5} />
          <Path d="M20 20l-4-4" />
        </>
      )}
      {name === 'findPeople' && (
        <>
          <Circle cx={10} cy={7.5} r={4.5} />
          <Path d="M2 20.5c0-4 3.6-6.5 8-6.5 1.6 0 3.1.3 4.3.9A5.5 5.5 0 0013 18.5c0 .7.1 1.4.4 2z" />
          <Path d="M19 14v3h3v2h-3v3h-2v-3h-3v-2h3v-3z" />
        </>
      )}
      {name === 'bell' && (
        <Path d="M12 2.5a6.5 6.5 0 00-6.5 6.5c0 4.6-1.9 6.9-2.6 7.6a.8.8 0 00.6 1.4h17a.8.8 0 00.6-1.4c-.7-.7-2.6-3-2.6-7.6A6.5 6.5 0 0012 2.5zM9.5 19.5a2.5 2.5 0 005 0z" />
      )}
      {name === 'back' && <Path d="M15 5l-7 7 7 7" />}
      {name === 'menu' && <Path d="M4.5 7h15M4.5 12h15M4.5 17h15" />}
      {name === 'more' && (
        <>
          <Circle cx={5.5} cy={12} r={0.9} />
          <Circle cx={12} cy={12} r={0.9} />
          <Circle cx={18.5} cy={12} r={0.9} />
        </>
      )}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" />}
      {name === 'mail' && (
        <>
          <Rect x={3.5} y={5.5} width={17} height={13} rx={2.5} />
          <Path d="M4 7l8 6 8-6" />
        </>
      )}
      {name === 'arrowLeft' && <Path d="M19 12H5M11 6l-6 6 6 6" />}
      {name === 'arrowRight' && <Path d="M5 12h14M13 6l6 6-6 6" />}
      {name === 'camera' && (
        <>
          <Path d="M4 8.5a2 2 0 012-2h2l1.5-2h5L16 6.5h2a2 2 0 012 2V17a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
          <Circle cx={12} cy={12.5} r={3.5} />
        </>
      )}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" />}
      {name === 'verified' && (
        <Path
          fillRule="evenodd"
          d="M12 1.8l2.5 1.9 3.1-.2 1 3 2.6 1.7-.9 3 .9 3-2.6 1.7-1 3-3.1-.2L12 22.2l-2.5-1.9-3.1.2-1-3-2.6-1.7.9-3-.9-3 2.6-1.7 1-3 3.1.2zM10.6 15.6l6-6-1.3-1.3-4.7 4.7-2.2-2.2-1.3 1.3z"
        />
      )}
    </Svg>
    </View>
  );
}
