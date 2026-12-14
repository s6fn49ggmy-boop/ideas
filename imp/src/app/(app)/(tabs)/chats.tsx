import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Pill } from '@/components/Button';
import { Placeholder } from '@/components/Placeholder';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';

const FOLDERS = ['All', 'Personal', 'Groups', 'Channels'];

export default function ChatsScreen() {
  const [folder, setFolder] = useState(0);
  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Text variant="screenTitle">Chats</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.folders} style={{ flexGrow: 0 }}>
        {FOLDERS.map((f, i) => (
          <Pill key={f} label={f} selected={i === folder} onPress={() => setFolder(i)} />
        ))}
      </ScrollView>
      <Placeholder
        icon="chats"
        title="No chats yet"
        body="DMs, groups with topics and channels will live here. Only verified people can message you."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  folders: { paddingHorizontal: 16, gap: 8 },
});
