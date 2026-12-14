import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { showDialog } from '@/lib/dialog';
import { Avatar } from '@/components/Avatar';
import { Pill } from '@/components/Button';
import { Field } from '@/components/Field';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { useUserId } from '@/features/auth/session';
import { isDemo } from '@/lib/env';
import type { PersonType } from '@/lib/models';
import { colors, radius } from '@/theme';
import { isHandleAvailable, uploadAvatar } from './api';
import { LIMITS, PERSON_TYPES, handleError, normalizeHandle, parseInterests } from './logic';

export type HandleStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'error';

/** Debounced "is this handle free?" check. */
export function useHandleStatus(handle: string, myId?: string | null): HandleStatus {
  const [result, setResult] = useState<{ handle: string; status: HandleStatus } | null>(null);
  const valid = !!handle && !handleError(handle);
  useEffect(() => {
    if (!valid) return;
    let live = true;
    const t = setTimeout(() => {
      isHandleAvailable(handle, myId)
        .then((ok) => live && setResult({ handle, status: ok ? 'available' : 'taken' }))
        .catch(() => live && setResult({ handle, status: 'error' }));
    }, 350);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [handle, myId, valid]);
  if (!handle) return 'idle';
  if (!valid) return 'invalid';
  return result?.handle === handle ? result.status : 'checking';
}

export function HandleField({ value, onChange, status, autoFocus }: {
  value: string; onChange: (v: string) => void; status: HandleStatus; autoFocus?: boolean;
}) {
  const error = status === 'invalid' ? handleError(value) : status === 'taken' ? 'That handle is taken' : null;
  const hint =
    status === 'checking' ? 'Checking…' : status === 'available' ? '✓ It’s yours' : status === 'error' ? 'Couldn’t check right now' : 'Letters, numbers, dots and underscores';
  return (
    <Field
      value={`@${value}`}
      onChangeText={(t) => onChange(normalizeHandle(t))}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="username"
      textContentType="username"
      autoFocus={autoFocus}
      error={error}
      hint={hint}
      accessibilityLabel="Handle"
    />
  );
}

export function TypePicker({ value, onChange }: { value: PersonType | null; onChange: (t: PersonType) => void }) {
  return (
    <View style={{ gap: 10 }} accessibilityRole="radiogroup">
      {PERSON_TYPES.map((t) => {
        const on = value === t.value;
        return (
          <Pressable
            key={t.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(t.value)}
            style={[styles.typeRow, on && styles.typeRowOn]}
          >
            <View style={[styles.typeDot, { backgroundColor: colors.typeDots[t.value] }]} />
            <View style={{ flex: 1 }}>
              <Text weight={700} size={17} color={on ? colors.onAccent : colors.text}>{t.label}</Text>
              <Text variant="meta" color={on ? 'rgba(0,0,0,0.6)' : colors.textMuted}>{t.hint}</Text>
            </View>
            {on && <Icon name="check" size={20} color={colors.onAccent} strokeWidth={2.4} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export const SUGGESTED_INTERESTS = [
  'streetwear', 'startups', 'music', 'film', 'design', 'photography', 'coaching',
  'running', 'skiing', 'basketball', 'fitness', 'content', 'fashion', 'ecommerce',
];

/** Type an interest and press return, or tap a suggestion. Tap a chosen one to remove it. */
export function InterestsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('');
  const full = value.length >= LIMITS.interests;
  const add = (raw: string) => {
    const next = parseInterests([...value, ...raw.split(',')]);
    onChange(next);
    setText('');
  };
  const toggle = (t: string) => (value.includes(t) ? onChange(value.filter((v) => v !== t)) : add(t));
  const suggestions = SUGGESTED_INTERESTS.filter((s) => !value.includes(s));
  return (
    <View style={{ gap: 14 }}>
      <Field
        value={text}
        onChangeText={(t) => (t.endsWith(',') ? add(t) : setText(t))}
        onSubmitEditing={() => text.trim() && add(text)}
        placeholder={full ? `That’s ${LIMITS.interests}, nice` : 'Add your own, then press return'}
        editable={!full}
        autoCapitalize="none"
        returnKeyType="done"
        submitBehavior="submit"
        hint={`${value.length}/${LIMITS.interests}`}
      />
      {value.length > 0 && (
        <View style={styles.chips}>
          {value.map((t) => <Pill key={t} label={`@${t}  ×`} selected onPress={() => toggle(t)} />)}
        </View>
      )}
      {!full && (
        <View style={styles.chips}>
          {suggestions.map((t) => <Pill key={t} label={`+ ${t}`} onPress={() => toggle(t)} />)}
        </View>
      )}
    </View>
  );
}

/** Round photo with a camera badge. Picks a square image and uploads it to Storage. */
export function AvatarPicker({ uri, name, onUploaded, size = 104 }: {
  uri: string | null; name: string; onUploaded: (url: string) => void; size?: number;
}) {
  const uid = useUserId();
  const [busy, setBusy] = useState(false);
  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: isDemo,
    });
    if (res.canceled || !res.assets[0] || !uid) return;
    setBusy(true);
    try {
      onUploaded(await uploadAvatar(uid, res.assets[0].uri, res.assets[0].mimeType, res.assets[0].base64));
    } catch (e) {
      showDialog('Upload failed', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Change profile photo" onPress={pick} style={{ alignSelf: 'center' }}>
      <Avatar uri={uri} name={name || '?'} size={size} />
      <View style={styles.camBadge}>
        {busy ? <ActivityIndicator color={colors.onAccent} size="small" /> : <Icon name="camera" size={18} color={colors.onAccent} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  typeRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16,
    backgroundColor: colors.surface1, borderRadius: radius.card, borderWidth: 1, borderColor: colors.surface3,
  },
  typeRowOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  typeDot: { width: 12, height: 12, borderRadius: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  camBadge: {
    position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, borderRadius: 17,
    backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.background,
  },
});
