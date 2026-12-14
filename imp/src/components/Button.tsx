import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors, font, radius } from '@/theme';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type ButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  variant?: 'primary' | 'glass' | 'ghost';
  loading?: boolean;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
};

/** Pill button. Primary is the white accent, glass sits on images, ghost is text only. */
export function Button({ label, variant = 'primary', loading, size = 'lg', disabled, style, ...rest }: ButtonProps) {
  const h = size === 'lg' ? 54 : 40;
  const fg = variant === 'primary' ? colors.onAccent : colors.text;
  const content = loading ? (
    <ActivityIndicator color={fg} />
  ) : (
    <Text style={{ fontFamily: font[700], fontSize: size === 'lg' ? 16 : 14, color: fg }}>{label}</Text>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : pressed ? 0.75 : 1 }, style]}
      {...rest}
    >
      {variant === 'glass' ? (
        <Glass radius={radius.pill} style={[styles.base, { height: h }]}>{content}</Glass>
      ) : (
        <View
          style={[
            styles.base,
            { height: h },
            variant === 'primary' && { backgroundColor: colors.accent },
          ]}
        >
          {content}
        </View>
      )}
    </Pressable>
  );
}

/** Round icon button, glass by default (header buttons, Connect / Message circles). */
export function CircleButton({ icon, size = 44, filled, label, onPress, iconSize }: {
  icon: IconName; size?: number; filled?: boolean; label: string; onPress?: () => void; iconSize?: number;
}) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  const glyph = <Icon name={icon} size={iconSize ?? size * 0.45} color={filled ? colors.onAccent : colors.text} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {filled ? (
        <View style={[shape, styles.center, { backgroundColor: colors.accent }]}>{glyph}</View>
      ) : (
        <Glass radius={size / 2} style={[shape, styles.center]}>{glyph}</Glass>
      )}
    </Pressable>
  );
}

/** Small pill: @tags, chips. `selected` turns it white. */
export function Pill({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const body = (
    <View style={[styles.pill, selected && { backgroundColor: colors.accent, borderColor: colors.accent }]}>
      <Text variant="pill" weight={500} color={selected ? colors.onAccent : colors.text}>{label}</Text>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} onPress={onPress}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  center: { alignItems: 'center', justifyContent: 'center' },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
});
