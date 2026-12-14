import type { ComponentRef, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, font, radius } from '@/theme';
import { Text } from './Text';

type Props = Omit<TextInputProps, 'ref'> & {
  label?: string; error?: string | null; hint?: string; max?: number; ref?: Ref<ComponentRef<typeof TextInput>>;
};

/** Text input on a charcoal surface, with label, counter and error line. */
export function Field({ label, error, hint, max, value, multiline, style, ref, ...rest }: Props) {
  const count = value?.length ?? 0;
  return (
    <View style={styles.wrap}>
      {label ? <Text variant="meta" muted style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        value={value}
        multiline={multiline}
        maxLength={max}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.accent}
        keyboardAppearance="dark"
        style={[styles.input, multiline && styles.multi, !!error && styles.inputError, style]}
        {...rest}
      />
      <View style={styles.foot}>
        <Text variant="meta" color={error ? colors.danger : colors.textMuted} style={{ flex: 1 }}>
          {error || hint || ' '}
        </Text>
        {max && count > max * 0.7 ? <Text variant="meta" muted>{count}/{max}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { marginLeft: 4 },
  input: {
    fontFamily: font[500],
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface1,
    borderRadius: radius.inset,
    borderWidth: 1,
    borderColor: colors.surface3,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  multi: { minHeight: 96, textAlignVertical: 'top', paddingTop: 14 },
  inputError: { borderColor: colors.danger },
  foot: { flexDirection: 'row', paddingHorizontal: 4, minHeight: 18 },
});
