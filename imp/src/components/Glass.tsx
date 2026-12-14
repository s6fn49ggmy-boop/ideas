import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { blur, colors } from '@/theme';

type Props = ViewProps & { intensity?: keyof typeof blur; radius?: number; bordered?: boolean };

/**
 * Frosted glass: blur + translucent charcoal + a hairline white border.
 * Android gets a slightly more solid charcoal instead of a live blur, which
 * keeps scrolling smooth on older phones.
 */
export function Glass({ intensity = 'glass', radius = 0, bordered = true, style, children, ...rest }: Props) {
  const shape = { borderRadius: radius, overflow: 'hidden' as const };
  return (
    <View style={[shape, bordered && styles.border, style]} {...rest}>
      {Platform.OS === 'android' ? (
        <View style={[StyleSheet.absoluteFill, styles.androidFill]} />
      ) : (
        <>
          <BlurView tint="dark" intensity={blur[intensity] * 2.6} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]} />
        </>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  border: { borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.glassBorder },
  androidFill: { backgroundColor: 'rgba(24,24,28,0.92)' },
});
