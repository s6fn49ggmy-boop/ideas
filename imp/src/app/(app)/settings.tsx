import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { showDialog } from '@/lib/dialog';
import { CircleButton } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { signOut } from '@/features/auth/api';
import { useSession } from '@/features/auth/session';
import { resetDemo } from '@/lib/demo/client';
import { isDemo } from '@/lib/env';
import { useMyProfile, useUpdateProfile } from '@/features/profile/api';
import { colors, radius } from '@/theme';
import brand from '../../../brand.json';

export default function SettingsScreen() {
  const session = useSession();
  const { data: me } = useMyProfile();
  const update = useUpdateProfile();

  const toggleGlobe = (value: boolean) =>
    update.mutate({ show_on_globe: value }, { onError: (e) => showDialog('Couldn’t save', e.message) });

  const confirmSignOut = () =>
    showDialog('Log out?', 'You can sign back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <Screen edges={['bottom']}>
      <TopBar left={<CircleButton icon="back" label="Back" onPress={() => router.back()} />} title="Settings" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text variant="meta" muted style={styles.section}>Privacy</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <Text style={{ flex: 1 }}>Show me on the globe</Text>
            <Switch
              value={update.isPending ? update.variables?.show_on_globe ?? true : me?.show_on_globe ?? true}
              onValueChange={toggleGlobe}
              trackColor={{ true: colors.accent, false: colors.surface3 }}
              thumbColor={colors.background}
              ios_backgroundColor={colors.surface3}
              {...({ activeThumbColor: colors.background } as object)}
            />
          </View>
        </View>
        <Text variant="meta" muted style={styles.note}>
          Only your city is ever shown, never your exact location.
        </Text>

        <Text variant="meta" muted style={styles.section}>Account</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <Text style={{ flex: 1 }}>Email</Text>
            <Text muted numberOfLines={1} style={{ maxWidth: '60%' }}>{session?.user.email ?? '–'}</Text>
          </View>
          <View style={styles.sep} />
          <View style={styles.row}>
            <Text style={{ flex: 1 }}>Verification</Text>
            <Text muted>{me?.verified_person ? 'Verified' : 'Not yet'}</Text>
          </View>
          <View style={styles.sep} />
          <Pressable accessibilityRole="button" onPress={confirmSignOut} style={styles.row}>
            <Text color={colors.danger} weight={600}>Log out</Text>
          </Pressable>
          {isDemo && (
            <>
              <View style={styles.sep} />
              <Pressable
                accessibilityRole="button"
                style={styles.row}
                onPress={() =>
                  showDialog('Reset the demo?', 'This removes every account and change made in this browser.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Reset', style: 'destructive', onPress: resetDemo },
                  ])
                }
              >
                <Text color={colors.danger} weight={600}>Reset demo</Text>
              </Pressable>
            </>
          )}
        </View>

        <Text variant="meta" muted center style={{ marginTop: 28 }}>{brand.name} · Phase 1</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16 },
  section: { marginTop: 20, marginBottom: 8, marginLeft: 6, textTransform: 'uppercase', letterSpacing: 0.6 },
  group: { backgroundColor: colors.surface1, borderRadius: radius.card, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 16, gap: 12 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.surface3, marginLeft: 16 },
  note: { marginTop: 8, marginHorizontal: 6 },
});
