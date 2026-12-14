import {
  InterTight_400Regular,
  InterTight_500Medium,
  InterTight_600SemiBold,
  InterTight_700Bold,
  InterTight_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter-tight';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { DialogHost } from '@/components/DialogHost';
import { Text } from '@/components/Text';
import { useSessionListener, useSessionStore } from '@/features/auth/session';
import { useMyProfile } from '@/features/profile/api';
import { isSupabaseConfigured } from '@/lib/env';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

export default function RootLayout() {
  return (
    <SafeAreaProvider style={{ backgroundColor: colors.background }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" />
        <Gate />
        <DialogHost />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

/** Decides which part of the app you can reach: setup → sign in → onboarding → app. */
function Gate() {
  useSessionListener();
  const [fontsLoaded] = useFonts({
    InterTight_400Regular,
    InterTight_500Medium,
    InterTight_600SemiBold,
    InterTight_700Bold,
    InterTight_800ExtraBold,
  });
  const ready = useSessionStore((s) => s.ready);
  const signedIn = useSessionStore((s) => !!s.session);
  const profile = useMyProfile();

  const profileSettled = !signedIn || !profile.isPending;
  const loading = !fontsLoaded || !ready || !profileSettled;

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync().catch(() => {});
  }, [loading]);

  if (loading) return <View style={styles.fill} />;

  if (signedIn && profile.isError) {
    return (
      <View style={[styles.fill, styles.center]}>
        <Text variant="screenTitle" center>Can’t load your profile</Text>
        <Text muted center style={{ marginTop: 8, marginBottom: 24 }}>Check your connection and try again.</Text>
        <Button label="Try again" onPress={() => profile.refetch()} />
      </View>
    );
  }

  const hasProfile = !!profile.data;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!isSupabaseConfigured}>
        <Stack.Screen name="setup" />
      </Stack.Protected>
      <Stack.Protected guard={isSupabaseConfigured && !signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !hasProfile}>
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && hasProfile}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Screen name="auth/callback" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center', padding: 32 },
});
