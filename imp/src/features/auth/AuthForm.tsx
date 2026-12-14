import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button, CircleButton } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { colors } from '@/theme';
import { emailError, passwordError } from './api';

/** Email + password form shared by sign-up and sign-in. */
export function AuthForm({ title, cta, footer, onSubmit, newPassword }: {
  title: string;
  cta: string;
  footer?: React.ReactNode;
  newPassword?: boolean;
  onSubmit: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pwRef = useRef<ComponentRef<typeof TextInput>>(null);

  const eErr = emailError(email);
  const pErr = newPassword ? passwordError(password) : password ? null : 'Enter your password';

  const submit = async () => {
    setTried(true);
    setError(null);
    if (eErr || pErr) return;
    setBusy(true);
    try {
      await onSubmit(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <CircleButton icon="back" label="Back" size={40} onPress={() => router.back()} />
        </View>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text variant="question">{title}</Text>
          <View style={{ marginTop: 28, gap: 4 }}>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => pwRef.current?.focus()}
              error={tried ? eErr : null}
              autoFocus
            />
            <Field
              ref={pwRef}
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={newPassword ? 'new-password' : 'current-password'}
              textContentType={newPassword ? 'newPassword' : 'password'}
              returnKeyType="go"
              onSubmitEditing={submit}
              error={tried ? pErr : null}
              hint={newPassword ? 'At least 8 characters' : undefined}
            />
          </View>
          {error ? <Text color={colors.danger} style={{ marginTop: 4 }}>{error}</Text> : null}
        </ScrollView>
        <View style={styles.footer}>
          <Button label={cta} onPress={submit} loading={busy} />
          {footer}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingTop: 8 },
  body: { padding: 24, paddingTop: 32 },
  footer: { paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
});
