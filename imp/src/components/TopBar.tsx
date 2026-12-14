import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from './Text';

/** Three-slot header: left, centred title, right. */
export function TopBar({ left, title, right }: { left?: ReactNode; title?: ReactNode; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      {/* Title is centred on the screen, whatever the widths of the sides. */}
      <View pointerEvents="none" style={[styles.title, { top: insets.top + 8 }]}>
        {typeof title === 'string' ? <Text weight={700} size={17} numberOfLines={1}>{title}</Text> : title}
      </View>
      <View style={styles.side}>{left}</View>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

/** Big text tabs, like "Globe · People · Afters" and "Connects · For you". */
export function BigTabs({ tabs, active, onChange }: { tabs: string[]; active: number; onChange?: (i: number) => void }) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {tabs.map((t, i) => (
        <Text
          key={t}
          variant="tabBig"
          size={20}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === active }}
          onPress={onChange ? () => onChange(i) : undefined}
          style={{ opacity: i === active ? 1 : 0.4 }}
        >
          {t}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 8, minHeight: 52, zIndex: 5 },
  side: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  title: { position: 'absolute', left: 110, right: 110, bottom: 8, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', gap: 14, alignItems: 'baseline' },
});
