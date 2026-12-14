import { router } from 'expo-router';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dock, font } from '@/theme';
import { Avatar } from './Avatar';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** The floating glass dock. Used as the TabList (asChild), so it receives the tab triggers as children. */
type ViewRef = Ref<ComponentRef<typeof View>>;

export function Dock({ children, style: _tabListStyle, ref, ...rest }: ViewProps & { ref?: ViewRef }) {
  const insets = useSafeAreaInsets();
  return (
    <View ref={ref} pointerEvents="box-none" {...rest} style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <Glass intensity="dock" radius={dock.radius} style={styles.dock}>
        {children}
      </Glass>
    </View>
  );
}

type DockButtonProps = Omit<TabTriggerSlotProps, 'ref'> & { ref?: ViewRef; icon?: IconName; label: string; badge?: number; children?: ReactNode };

/** One dock item. Active items get a small white dot underneath. */
export function DockButton({ icon, label, badge, isFocused, children, ref, ...rest }: DockButtonProps) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      {...rest}
      style={styles.item}
    >
      {children ?? <Icon name={icon!} size={25} color={colors.text} strokeWidth={1.7} />}
      {!!badge && badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      )}
      <View style={[styles.dot, { opacity: isFocused && !children ? 1 : 0 }]} />
    </Pressable>
  );
}

/** The white + pill in the middle. Opens Create full screen, above the dock. */
export function CreatePill() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Create"
      onPress={() => router.push('/create')}
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.8 : 1 }]}
    >
      <View style={styles.pill}>
        <Icon name="plus" size={22} color={colors.onAccent} strokeWidth={2.4} />
      </View>
    </Pressable>
  );
}

export function DockAvatar({ uri, name, focused }: { uri?: string | null; name: string; focused?: boolean }) {
  return <Avatar uri={uri} name={name} size={34} ring={focused} />;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  dock: {
    height: dock.height,
    width: '100%',
    maxWidth: dock.maxWidth,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  item: { flex: 1, height: dock.height, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', bottom: 9, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text },
  pill: {
    width: dock.createPill.width,
    height: dock.createPill.height,
    borderRadius: dock.createPill.height / 2,
    backgroundColor: dock.createPill.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 10,
    left: '52%',
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    backgroundColor: colors.unread,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: font[700], fontSize: 11, color: colors.text },
});
