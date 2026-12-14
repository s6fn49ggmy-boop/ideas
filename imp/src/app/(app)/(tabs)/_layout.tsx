import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';

import { CreatePill, Dock, DockAvatar, DockButton } from '@/components/Dock';
import { useMyProfile } from '@/features/profile/api';

export default function TabsLayout() {
  const { data: me } = useMyProfile();
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <Dock>
          <TabTrigger name="globe" href="/" asChild>
            <DockButton icon="globe" label="Globe" />
          </TabTrigger>
          <TabTrigger name="feed" href="/feed" asChild>
            <DockButton icon="feed" label="Feed" />
          </TabTrigger>
          <CreatePill />
          <TabTrigger name="chats" href="/chats" asChild>
            <DockButton icon="chats" label="Chats" badge={0} />
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <ProfileTab name={me?.display_name ?? ''} uri={me?.avatar_url} />
          </TabTrigger>
        </Dock>
      </TabList>
    </Tabs>
  );
}

// TabTrigger (asChild) passes isFocused/onPress down; forward them to the DockButton.
function ProfileTab({ name, uri, ...trigger }: { name: string; uri?: string | null } & Record<string, unknown>) {
  return (
    <DockButton label="Profile" {...trigger}>
      <DockAvatar uri={uri} name={name} focused={!!trigger.isFocused} />
    </DockButton>
  );
}
