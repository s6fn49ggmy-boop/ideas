import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { showDialog } from '@/lib/dialog';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { useMyProfile, useUpdateProfile } from '@/features/profile/api';
import { AvatarPicker, HandleField, InterestsInput, TypePicker, useHandleStatus } from '@/features/profile/fields';
import { LIMITS, draftToRow, rowToDraft, validateDraft, type ProfileDraft } from '@/features/profile/logic';
import type { ProfileRow } from '@/lib/models';
import { colors } from '@/theme';

export default function EditProfileScreen() {
  const { data: me } = useMyProfile();
  if (!me) return null;
  return <EditProfileForm me={me} />;
}

function EditProfileForm({ me }: { me: ProfileRow }) {
  const update = useUpdateProfile();
  const [d, setD] = useState<ProfileDraft>(() => rowToDraft(me));
  const [avatar, setAvatar] = useState(me.avatar_url);
  const handleStatus = useHandleStatus(d.handle, me.id);

  const set = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  const errors = validateDraft(d);
  const handleOk = d.handle === me.handle || handleStatus === 'available';
  const canSave = Object.keys(errors).length === 0 && handleOk && !update.isPending;

  const save = () => {
    if (!canSave) return;
    update.mutate(
      { ...draftToRow(d), avatar_url: avatar },
      {
        onSuccess: () => router.back(),
        onError: (e) => showDialog('Couldn’t save', e.message),
      },
    );
  };

  return (
    <Screen edges={Platform.OS === 'ios' ? ['bottom'] : ['top', 'bottom']}>
      <TopBar
        left={<HeaderText label="Cancel" onPress={() => router.back()} />}
        title="Edit profile"
        right={<HeaderText label={update.isPending ? 'Saving…' : 'Save'} bold disabled={!canSave} onPress={save} />}
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <AvatarPicker uri={avatar} name={d.display_name} onUploaded={setAvatar} />

          <Section title="Name">
            <Field value={d.display_name} onChangeText={(t) => set('display_name', t)} error={errors.display_name}
              autoCapitalize="words" max={LIMITS.displayName} accessibilityLabel="Name" />
          </Section>
          <Section title="Handle">
            <HandleField value={d.handle} onChange={(v) => set('handle', v)}
              status={d.handle === me.handle ? 'idle' : handleStatus} />
          </Section>
          <Section title="Type of person">
            <TypePicker value={d.type} onChange={(t) => set('type', t)} />
          </Section>
          <Section title="Based in">
            <Field value={d.city} onChangeText={(t) => set('city', t)} error={errors.city}
              autoCapitalize="words" max={LIMITS.city} accessibilityLabel="City" />
          </Section>
          <Section title="Uni (optional)">
            <Field value={d.uni} onChangeText={(t) => set('uni', t)} error={errors.uni}
              autoCapitalize="words" max={LIMITS.uni} accessibilityLabel="Uni" />
          </Section>
          <Section title="Bio">
            <Field value={d.bio} onChangeText={(t) => set('bio', t)} error={errors.bio} multiline
              max={LIMITS.bio} accessibilityLabel="Bio" />
          </Section>
          <Section title="Looking for">
            <Field value={d.looking_for} onChangeText={(t) => set('looking_for', t)} error={errors.looking_for}
              max={LIMITS.lookingFor} accessibilityLabel="Looking for" />
          </Section>
          <Section title="Can help with">
            <Field value={d.can_help_with} onChangeText={(t) => set('can_help_with', t)} error={errors.can_help_with}
              max={LIMITS.canHelpWith} accessibilityLabel="Can help with" />
          </Section>
          <Section title="Interests">
            <InterestsInput value={d.interests} onChange={(v) => set('interests', v)} />
          </Section>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 22 }}>
      <Text variant="meta" muted style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function HeaderText({ label, onPress, bold, disabled }: { label: string; onPress: () => void; bold?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} hitSlop={10}>
      <Text weight={bold ? 700 : 500} size={16} color={disabled ? colors.textMuted : colors.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 60 },
  sectionTitle: { marginBottom: 8, marginLeft: 4 },
});
