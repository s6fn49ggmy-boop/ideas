import { StyleSheet, View } from 'react-native';

import brand from '../../brand.json';
import { colors, font } from '@/theme';
import { Text } from './Text';

/** Lowercase wordmark in Inter Tight 800. The dot on the i is its own white circle. */
export function Wordmark({ size = 24 }: { size?: number }) {
  const word = brand.wordmark;
  const hasI = word.startsWith('i');
  const lineHeight = Math.round(size * 1.15);
  const textStyle = { fontFamily: font[800], fontSize: size, lineHeight, letterSpacing: -0.04 * size };
  if (!hasI) return <Text style={textStyle}>{word}</Text>;
  const dot = size * 0.22;
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel={brand.name}>
      <View>
        <Text style={textStyle}>ı</Text>
        <View
          style={{
            position: 'absolute',
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            backgroundColor: colors.accent,
            // Same placement as the prototype: .17em down, just right of centre.
            top: (lineHeight - size) / 2 + size * 0.065,
            left: '50%',
            marginLeft: -size * 0.03,
          }}
        />
      </View>
      <Text style={textStyle}>{word.slice(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-start' } });
