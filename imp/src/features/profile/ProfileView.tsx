import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { showDialog } from '@/lib/dialog';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircleButton, Pill } from '@/components/Button';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import type { ProfileRow } from '@/lib/models';
import { colors, dock, radius, type } from '@/theme';
import { useProfileStats } from './api';
import { formatCount, nameLines, profileTags } from './logic';

const TILE = 112;
const TILE_GAP = 10;

/** Profile: photo behind a frosted sheet, huge name, stats, @tags, carousel, "Looking for". */
export function ProfileView({ profile: p, isMe }: { profile: ProfileRow; isMe?: boolean }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const stats = useProfileStats(p.id);
  const carousel = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollX = useRef(0);
  const tags = profileTags(p);
  const lines = nameLines(p.display_name);

  const step = (dir: 1 | -1) => {
    scrollX.current = Math.max(0, scrollX.current + dir * (TILE + TILE_GAP) * 2);
    carousel.current?.scrollTo({ x: scrollX.current, animated: true });
  };
  const soon = (what: string) => showDialog(what, 'This arrives in a later update.');

  return (
    <View style={styles.root}>
      {/* The person's photo fills the background behind the glass sheet. */}
      <View style={[StyleSheet.absoluteFill, { height: height * 0.75 }]}>
        {p.avatar_url ? (
          <Image source={{ uri: p.avatar_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <LinearGradient colors={[colors.surface3, colors.background]} style={StyleSheet.absoluteFill} />
        )}
        <LinearGradient
          colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.15)', colors.background]}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <TopBar
        left={
          isMe ? (
            <CircleButton icon="menu" label="Settings" onPress={() => router.push('/settings')} />
          ) : (
            <CircleButton icon="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          )
        }
        title={`@${p.handle}`}
        right={
          isMe ? (
            <Pressable accessibilityRole="button" onPress={() => router.push('/edit-profile')}>
              <Glass radius={14} style={styles.editBtn}>
                <Text weight={700} size={15} numberOfLines={1}>Edit Profile</Text>
              </Glass>
            </Pressable>
          ) : (
            <CircleButton icon="more" label="More" onPress={() => soon('Report or block')} />
          )
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingTop: 8, paddingBottom: (isMe ? dock.height + 24 : 0) + insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Glass intensity="sheet" radius={radius.sheet} style={styles.sheet}>
          <View style={styles.grabber} />

          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              {lines.map((l, i) => (
                <Text key={i} variant="profileName" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                  {l}
                </Text>
              ))}
            </View>
            {!isMe && (
              <View style={styles.nameActions}>
                <CircleButton icon="check" label="Connect" size={48} onPress={() => soon('Connect')} />
                <CircleButton icon="mail" label="Message" size={48} filled onPress={() => soon('Message')} />
              </View>
            )}
          </View>

          <View style={styles.handleRow}>
            <Text muted>@{p.handle}</Text>
            {p.verified_person && <Icon name="verified" size={16} color={colors.textMuted} />}
          </View>

          {p.bio ? <Text style={styles.bio}>{p.bio}</Text> : isMe ? (
            <Text muted style={styles.bio} onPress={() => router.push('/edit-profile')}>
              Add a bio so people know what you’re building.
            </Text>
          ) : null}

          <View style={styles.stats}>
            <Stat value={stats.data?.followers} label="Followers" />
            <Stat value={stats.data?.connects} label="Connects" />
            <Stat value={stats.data?.posts} label="Posts" />
          </View>

          {tags.length > 0 && (
            <View style={styles.tags}>
              {tags.map((t) => <Pill key={t} label={`@${t}`} />)}
            </View>
          )}

          <ScrollView
            ref={carousel}
            horizontal
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => { scrollX.current = e.nativeEvent.contentOffset.x; }}
            scrollEventThrottle={32}
            style={styles.carousel}
            contentContainerStyle={{ gap: TILE_GAP, paddingHorizontal: 0 }}
          >
            {isMe ? (
              <Pressable accessibilityRole="button" onPress={() => router.push('/create')}>
                <View style={[styles.tile, styles.addTile]}>
                  <Icon name="plus" size={28} />
                  <Text variant="meta" weight={600} center style={{ marginTop: 6 }}>First post</Text>
                </View>
              </Pressable>
            ) : null}
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.tile, { opacity: 0.55 - i * 0.12 }]} />
            ))}
          </ScrollView>
          <View style={styles.arrows}>
            <CircleButton icon="arrowLeft" label="Previous" onPress={() => step(-1)} />
            <CircleButton icon="arrowRight" label="Next" onPress={() => step(1)} />
          </View>

          {p.looking_for ? <InfoCard label="Looking for" value={p.looking_for} /> : null}
          {p.can_help_with ? <InfoCard label="Can help with" value={p.can_help_with} /> : null}

          <Text variant="meta" muted center style={{ marginTop: 18 }}>
            {p.city ? `Based in ${p.city} · ` : ''}Joined {new Date(p.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
          </Text>
        </Glass>
      </ScrollView>
    </View>
  );
}

function Stat({ value, label }: { value?: number; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text variant="stat">{value == null ? '–' : formatCount(value)}</Text>
      <Text muted variant="meta" size={14} style={{ marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text muted variant="meta">{label}</Text>
      <Text weight={700} size={17} style={{ marginTop: 4 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  editBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  sheet: { marginHorizontal: 12, paddingHorizontal: 20, paddingBottom: 24 },
  grabber: { alignSelf: 'center', width: 44, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.28)', marginTop: 10, marginBottom: 18 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameActions: { flexDirection: 'row', gap: 10 },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  bio: { ...type.body, fontSize: 16, marginTop: 14 },
  stats: { flexDirection: 'row', marginTop: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20 },
  carousel: { marginTop: 22, marginHorizontal: -8 },
  tile: { width: TILE, height: TILE, borderRadius: radius.tile, backgroundColor: colors.surface2 },
  addTile: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.glassBorder, borderStyle: 'dashed', backgroundColor: 'rgba(255,255,255,0.03)' },
  arrows: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 16 },
  info: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radius.card, padding: 16, marginTop: 18 },
});
