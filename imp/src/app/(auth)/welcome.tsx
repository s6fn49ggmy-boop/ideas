import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { showDialog } from '@/lib/dialog';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Wordmark } from '@/components/Wordmark';
import { signInWithApple, signInWithGoogle } from '@/features/auth/api';
import { signInAsSample } from '@/lib/demo/client';
import { AUTH_PROVIDERS, isDemo } from '@/lib/env';
import { radius } from '@/theme';

export default function Welcome() {
  const social = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'ERR_REQUEST_CANCELED') return;
      showDialog('Sign-in failed', e instanceof Error ? e.message : 'Try again.');
    }
  };

  return (
    <Screen style={styles.root}>
      <View style={styles.hero}>
        <Wordmark size={72} />
        <Text variant="question" center style={{ marginTop: 28 }}>
          For people building{'\n'}something.
        </Text>
        <Text muted center style={{ marginTop: 12, maxWidth: 300 }}>
          Share what you’re trying, find people on the same path and meet up at Afters.
        </Text>
      </View>

      <View style={styles.actions}>
        {AUTH_PROVIDERS.apple && Platform.OS === 'ios' && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={radius.pill}
            style={{ height: 54 }}
            onPress={() => social(signInWithApple)}
          />
        )}
        {AUTH_PROVIDERS.google && (
          <Button label="Continue with Google" variant="glass" onPress={() => social(signInWithGoogle)} />
        )}
        {isDemo && (
          <Text variant="meta" muted center style={{ marginBottom: 6 }}>
            Demo: sample people, and anything you enter stays in this browser.
          </Text>
        )}
        <Button label="Create account" onPress={() => router.push('/sign-up')} />
        {isDemo && <Button label="Look around as a sample account" variant="glass" onPress={() => signInAsSample()} />}
        <Button label="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 24 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: 10, paddingBottom: 12 },
});
