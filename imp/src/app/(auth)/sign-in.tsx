import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { AuthForm } from '@/features/auth/AuthForm';
import { signInWithEmail } from '@/features/auth/api';

export default function SignIn() {
  return (
    <AuthForm
      title="Welcome back"
      cta="Sign in"
      onSubmit={signInWithEmail}
      footer={<Button label="New here? Create an account" variant="ghost" size="md" onPress={() => router.replace('/sign-up')} />}
    />
  );
}
