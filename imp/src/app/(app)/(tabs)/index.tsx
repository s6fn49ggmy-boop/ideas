import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { Glass } from '@/components/Glass';
import { Icon, type IconName } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { BigTabs } from '@/components/TopBar';
import { Wordmark } from '@/components/Wordmark';
import { useMyProfile } from '@/features/profile/api';
import { colors, radius } from '@/theme';

/** Globe (home). The real Mapbox globe lands in Phase 3; this holds its place. */
export default function GlobeScreen() {
  const { data: me } = useMyProfile();
  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Wordmark />
        <View style={styles.icons}>
          <HeaderIcon name="search" label="Search" />
          <HeaderIcon name="findPeople" label="Find people" />
          <HeaderIcon name="bell" label="Activity" />
        </View>
      </View>

      <Glass radius={radius.card} style={styles.card}>
        <View style={styles.cardTop}>
          <BigTabs tabs={['Globe', 'People', 'Afters']} active={0} />
          <View style={styles.online}>
            <View style={styles.onlineDot} />
            <Text variant="meta" weight={600}>0 online</Text>
          </View>
        </View>
        <Text muted variant="meta" style={{ marginTop: 10 }}>
          Your people and Afters will show up here once you connect with someone.
        </Text>
      </Glass>

      <View style={styles.globeWrap}>
        <GlobeArt />
        {me?.city ? (
          <Glass radius={radius.pill} style={styles.youPin}>
            <Text variant="meta" weight={600}>You · {me.city}</Text>
          </Glass>
        ) : null}
        <Text muted variant="meta" center style={styles.soon}>The live 3D globe is coming soon</Text>
      </View>
    </Screen>
  );
}

function HeaderIcon({ name, label }: { name: IconName; label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} style={styles.headerBtn}>
      <Icon name={name} size={24} />
    </Pressable>
  );
}

/** A quiet wireframe globe so the home screen isn't empty before Phase 3. */
function GlobeArt() {
  const r = 130;
  return (
    <Svg width={r * 2 + 20} height={r * 2 + 20} viewBox={`${-r - 10} ${-r - 10} ${r * 2 + 20} ${r * 2 + 20}`}>
      <Defs>
        <RadialGradient id="g" cx="35%" cy="30%" r="80%">
          <Stop offset="0" stopColor="#2A2A30" />
          <Stop offset="1" stopColor="#0B0B0D" />
        </RadialGradient>
      </Defs>
      <Circle r={r} fill="url(#g)" stroke="rgba(255,255,255,0.14)" />
      {[0.35, 0.7].map((k) => (
        <Ellipse key={`lat${k}`} rx={r} ry={r * k} fill="none" stroke="rgba(255,255,255,0.08)" />
      ))}
      {[0.25, 0.6, 0.9].map((k) => (
        <Ellipse key={`lng${k}`} rx={r * k} ry={r} fill="none" stroke="rgba(255,255,255,0.08)" />
      ))}
      <Circle cx={-r * 0.12} cy={-r * 0.42} r={6} fill={colors.accent} />
      <Circle cx={-r * 0.12} cy={-r * 0.42} r={14} fill="rgba(255,255,255,0.12)" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  icons: { flexDirection: 'row', gap: 14 },
  headerBtn: { padding: 4 },
  card: { marginHorizontal: 12, padding: 16 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  online: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface2,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill,
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.online },
  globeWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 90 },
  youPin: { position: 'absolute', top: '30%', paddingHorizontal: 12, paddingVertical: 6 },
  soon: { marginTop: 18 },
});
