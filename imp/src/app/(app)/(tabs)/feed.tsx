import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Placeholder } from '@/components/Placeholder';
import { Screen } from '@/components/Screen';
import { BigTabs } from '@/components/TopBar';

export default function FeedScreen() {
  const [tab, setTab] = useState(0);
  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <BigTabs tabs={['Connects', 'For you']} active={tab} onChange={setTab} />
      </View>
      <Placeholder
        icon="feed"
        title={tab === 0 ? 'Nothing from your connects yet' : 'Your feed is warming up'}
        body="Posts, results and opportunities from people on your path will show up here."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ header: { paddingHorizontal: 16, paddingVertical: 12 } });
