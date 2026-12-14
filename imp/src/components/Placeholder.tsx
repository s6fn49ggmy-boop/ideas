import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Empty state for screens that arrive in a later build phase. */
export function Placeholder({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={styles.wrap}>
      <Glass radius={36} style={styles.circle}>
        <Icon name={icon} size={30} color={colors.text} />
      </Glass>
      <Text variant="screenTitle" center style={{ marginTop: 20 }}>{title}</Text>
      <Text muted center style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 80 },
  circle: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  body: { marginTop: 8, maxWidth: 300 },
});
