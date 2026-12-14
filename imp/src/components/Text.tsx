import { Text as RNText, type TextProps } from 'react-native';

import { colors, font, type FontWeight, type as typeScale } from '@/theme';

type Props = TextProps & {
  variant?: keyof typeof typeScale;
  weight?: FontWeight;
  muted?: boolean;
  color?: string;
  size?: number;
  center?: boolean;
};

export function Text({ variant = 'body', weight, muted, color, size, center, style, ...rest }: Props) {
  return (
    <RNText
      style={[
        typeScale[variant],
        { color: color ?? (muted ? colors.textMuted : colors.text) },
        weight != null && { fontFamily: font[weight] },
        size != null && { fontSize: size },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  );
}
