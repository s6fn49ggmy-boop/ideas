import { router } from 'expo-router';

import { CircleButton } from '@/components/Button';
import { Placeholder } from '@/components/Placeholder';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';

/** Create (camera) opens full screen over everything. The camera arrives in Phase 2. */
export default function CreateScreen() {
  return (
    <Screen edges={['bottom']}>
      <TopBar left={<CircleButton icon="close" label="Close" onPress={() => router.back()} />} title="New post" />
      <Placeholder
        icon="camera"
        title="Camera coming soon"
        body="Tap for a photo, hold for a video. Then trim, add a filter and post it."
      />
    </Screen>
  );
}
