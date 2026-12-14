import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, font } from '@/theme';
import { Text } from './Text';

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

export function Avatar({ uri, name, size = 40, ring }: { uri?: string | null; name: string; size?: number; ring?: boolean }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[shape, styles.base, ring && styles.ring]}>
      {uri ? (
        <Image source={{ uri }} style={shape} contentFit="cover" transition={150} />
      ) : (
        <Text style={{ fontFamily: font[700], fontSize: size * 0.38, color: colors.text }}>{initials(name)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.surface3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ring: { borderWidth: 2, borderColor: colors.accent },
});
