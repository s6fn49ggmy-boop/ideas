import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { showDialog } from '@/lib/dialog';
import { Button, CircleButton } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { signOut } from '@/features/auth/api';
import { useCreateProfile } from '@/features/profile/api';
import { AvatarPicker, HandleField, InterestsInput, TypePicker, useHandleStatus } from '@/features/profile/fields';
import { LIMITS, draftToRow, emptyDraft, suggestHandle, validateDraft, type ProfileDraft } from '@/features/profile/logic';
import { colors } from '@/theme';

type Step = {
  key: string;
  title: string;
  sub?: string;
  optional?: boolean;
  /** Fields that must be valid before moving on. */
  checks: (keyof ProfileDraft)[];
};

const STEPS: Step[] = [
  { key: 'name', title: 'What’s your name?', sub: 'Your real name. It’s how people will find you.', checks: ['display_name'] },
  { key: 'handle', title: 'Pick your @handle', checks: ['handle'] },
  { key: 'type', title: 'Which sounds most like you?', sub: 'You can change this later.', checks: ['type'] },
  { key: 'place', title: 'Where are you based?', sub: 'Only your city is shown, never your exact location.', checks: ['city', 'uni'] },
  { key: 'about', title: 'What are you building?', sub: 'A line or two. What you’re working on, what you need.', checks: ['bio', 'looking_for', 'can_help_with'] },
  { key: 'interests', title: 'Add a few interests', sub: 'These become the @tags on your profile.', optional: true, checks: ['interests'] },
  { key: 'photo', title: 'Add a photo', sub: 'It fills the back of your profile.', optional: true, checks: [] },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const [d, setD] = useState<ProfileDraft>(emptyDraft);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [touchedHandle, setTouchedHandle] = useState(false);
  const create = useCreateProfile();
  const handleStatus = useHandleStatus(d.handle);

  const step = STEPS[i];
  const set = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  const errors = validateDraft(d);
  const stepOk =
    step.checks.every((k) => !errors[k]) && (step.key !== 'handle' || handleStatus === 'available');
  const last = i === STEPS.length - 1;

  const next = () => {
    if (!stepOk) return;
    // Suggest a handle from their name the first time they reach the handle step.
    if (step.key === 'name' && !touchedHandle && !d.handle) set('handle', suggestHandle(d.display_name));
    if (!last) return setI(i + 1);
    create.mutate(
      { ...draftToRow(d), avatar_url: avatar },
      {
        onError: (e) => {
          showDialog('Couldn’t create your profile', e.message);
          if (/handle/i.test(e.message)) setI(STEPS.findIndex((s) => s.key === 'handle'));
        },
      },
    );
    // On success the root layout sees the new profile and opens the app.
  };

  const back = () => (i === 0 ? signOut() : setI(i - 1));

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <CircleButton icon="back" label={i === 0 ? 'Sign out' : 'Back'} onPress={back} size={40} />
          <View style={styles.progress}>
            {STEPS.map((s, n) => (
              <View key={s.key} style={[styles.seg, n <= i && styles.segOn]} />
            ))}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text variant="question">{step.title}</Text>
          {step.sub ? <Text muted style={{ marginTop: 10 }}>{step.sub}</Text> : null}

          <View style={{ marginTop: 28, gap: 6 }}>
            {step.key === 'name' && (
              <Field
                value={d.display_name}
                onChangeText={(t) => set('display_name', t)}
                placeholder="First and last name"
                autoFocus
                autoComplete="name"
                textContentType="name"
                autoCapitalize="words"
                max={LIMITS.displayName}
                returnKeyType="next"
                onSubmitEditing={next}
              />
            )}
            {step.key === 'handle' && (
              <HandleField
                value={d.handle}
                onChange={(v) => { setTouchedHandle(true); set('handle', v); }}
                status={handleStatus}
                autoFocus
              />
            )}
            {step.key === 'type' && <TypePicker value={d.type} onChange={(t) => set('type', t)} />}
            {step.key === 'place' && (
              <>
                <Field label="City" value={d.city} onChangeText={(t) => set('city', t)} placeholder="e.g. London"
                  autoFocus autoCapitalize="words" textContentType="addressCity" max={LIMITS.city} />
                <Field label="Uni (optional)" value={d.uni} onChangeText={(t) => set('uni', t)}
                  placeholder="e.g. King’s College London" autoCapitalize="words" max={LIMITS.uni} />
              </>
            )}
            {step.key === 'about' && (
              <>
                <Field label="Bio" value={d.bio} onChangeText={(t) => set('bio', t)} multiline max={LIMITS.bio}
                  placeholder="Building an app, a streetwear brand and a coaching career." />
                <Field label="Looking for" value={d.looking_for} onChangeText={(t) => set('looking_for', t)}
                  max={LIMITS.lookingFor} placeholder="A developer, early users" />
                <Field label="Can help with" value={d.can_help_with} onChangeText={(t) => set('can_help_with', t)}
                  max={LIMITS.canHelpWith} placeholder="Branding, first 100 customers" />
              </>
            )}
            {step.key === 'interests' && <InterestsInput value={d.interests} onChange={(v) => set('interests', v)} />}
            {step.key === 'photo' && (
              <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                <AvatarPicker uri={avatar} name={d.display_name} onUploaded={setAvatar} size={160} />
              </View>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label={last ? (avatar ? 'Finish' : 'Skip and finish') : step.optional && stepIsEmpty(step, d) ? 'Skip' : 'Continue'}
            onPress={next}
            disabled={!stepOk}
            loading={create.isPending}
          />
          {i === 0 && (
            <Text variant="meta" muted center style={{ marginTop: 12 }}>
              Imp is for people aged 13 and over.
            </Text>
          )}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function stepIsEmpty(step: Step, d: ProfileDraft) {
  return step.key === 'interests' && d.interests.length === 0;
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingTop: 8 },
  progress: { flex: 1, flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.surface3 },
  segOn: { backgroundColor: colors.accent },
  body: { padding: 24, paddingTop: 32 },
  footer: { paddingHorizontal: 24, paddingBottom: 12, paddingTop: 8 },
});
