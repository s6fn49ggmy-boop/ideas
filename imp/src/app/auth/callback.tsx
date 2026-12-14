import { Redirect } from 'expo-router';

// OAuth and email links come back to imp://auth/callback. The auth code is
// handled in src/features/auth/api.ts, so this route just sends you home.
export default function AuthCallback() {
  return <Redirect href="/" />;
}
