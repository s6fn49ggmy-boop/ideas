import { ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Wordmark } from '@/components/Wordmark';
import { colors, radius } from '@/theme';

/** Shown only in development when the Supabase env vars are missing. */
export default function Setup() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <Wordmark size={40} />
        <Text variant="screenTitle" style={{ marginTop: 28 }}>Connect Supabase to start</Text>
        <Text muted style={{ marginTop: 8 }}>
          The app needs your Supabase project URL and anon key. Add them to a file called .env in the project folder,
          then restart with npx expo start --clear.
        </Text>
        <View style={styles.code}>
          <Text variant="meta" style={styles.mono}>EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co</Text>
          <Text variant="meta" style={styles.mono}>EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ…</Text>
        </View>
        <Text muted variant="meta">Find both in Supabase → Project Settings → API. See docs/PROGRESS.md for the full steps.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: 24, paddingTop: 48 },
  code: { backgroundColor: colors.surface1, borderRadius: radius.inset, padding: 16, marginVertical: 20, gap: 6 },
  mono: { fontFamily: undefined, color: colors.text },
});
