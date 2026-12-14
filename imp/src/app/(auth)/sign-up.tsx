import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { AuthForm } from '@/features/auth/AuthForm';
import { signUpWithEmail } from '@/features/auth/api';

export default function SignUp() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return (
      <Screen style={styles.sent}>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Text variant="question">Check your inbox</Text>
          <Text muted style={{ marginTop: 12 }}>
            We sent a link to {sentTo}. Tap it on this phone to confirm your email, then sign in.
          </Text>
        </View>
        <Button label="Go to sign in" onPress={() => router.replace('/sign-in')} />
      </Screen>
    );
  }

  return (
    <AuthForm
      title="Create your account"
      cta="Create account"
      newPassword
      onSubmit={async (email, password) => {
        const { needsConfirmation } = await signUpWithEmail(email, password);
        if (needsConfirmation) setSentTo(email.trim());
        // Otherwise the session listener picks up the new session and opens onboarding.
      }}
      footer={
        <Text variant="meta" muted center>
          By continuing you confirm you’re 13 or older.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({ sent: { paddingHorizontal: 24, paddingBottom: 12 } });
