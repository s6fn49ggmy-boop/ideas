import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { CircleButton } from '@/components/Button';
import { Placeholder } from '@/components/Placeholder';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { ProfileView } from '@/features/profile/ProfileView';
import { useMyProfile, useProfileByHandle } from '@/features/profile/api';
import { colors } from '@/theme';

/** Someone else's profile at /u/<handle>. */
export default function UserProfileScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const me = useMyProfile();
  const q = useProfileByHandle(String(handle ?? '').toLowerCase());

  if (q.isPending) {
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.text} />
      </Screen>
    );
  }
  if (!q.data) {
    return (
      <Screen edges={['bottom']}>
        <TopBar left={<CircleButton icon="back" label="Back" onPress={() => router.back()} />} />
        <View style={{ flex: 1 }}>
          <Placeholder icon="findPeople" title="Profile not found" body={`There’s no one at @${handle}.`} />
        </View>
      </Screen>
    );
  }
  return <ProfileView profile={q.data} isMe={q.data.id === me.data?.id} />;
}
