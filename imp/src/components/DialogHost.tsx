import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { closeDialog, useDialogStore } from '@/lib/dialog';
import { colors, radius } from '@/theme';
import { Glass } from './Glass';
import { Text } from './Text';

/** Renders whatever showDialog() asked for. Mount once at the root. */
export function DialogHost() {
  const dialog = useDialogStore((s) => s.dialog);
  if (!dialog) return null;
  const press = (fn?: () => void) => {
    closeDialog();
    fn?.();
  };
  const cancel = dialog.buttons.find((b) => b.style === 'cancel');
  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => press(cancel?.onPress)}>
      <Pressable style={styles.backdrop} onPress={() => press(cancel?.onPress)} accessibilityLabel="Close">
        <Pressable onPress={() => {}} style={styles.wrap}>
          <Glass intensity="sheet" radius={radius.card} style={styles.card}>
            <Text weight={700} size={18} center>{dialog.title}</Text>
            {dialog.message ? <Text muted center style={{ marginTop: 6 }}>{dialog.message}</Text> : null}
            <View style={[styles.buttons, dialog.buttons.length > 2 && { flexDirection: 'column' }]}>
              {dialog.buttons.map((b, i) => {
                const primary = b.style !== 'cancel' && i === dialog.buttons.length - 1;
                return (
                  <Pressable
                    key={b.text}
                    accessibilityRole="button"
                    onPress={() => press(b.onPress)}
                    style={({ pressed }) => [styles.btn, primary && styles.btnPrimary, { opacity: pressed ? 0.75 : 1 }]}
                  >
                    <Text
                      weight={700}
                      size={15}
                      color={b.style === 'destructive' ? colors.danger : primary ? colors.onAccent : colors.text}
                    >
                      {b.text}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Glass>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  wrap: { width: '100%', maxWidth: 320 },
  card: { padding: 20 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 18 },
  btn: {
    flex: 1, minHeight: 46, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 12,
  },
  btnPrimary: { backgroundColor: colors.accent },
});
