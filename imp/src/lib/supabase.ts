import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from './database.types';
import { demoClient } from './demo/client';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isDemo, isSupabaseConfigured } from './env';

// When the env vars are missing the app shows a setup screen and never calls
// Supabase, so a placeholder client is fine.
const realClient = () => createClient<Database>(
  isSupabaseConfigured ? SUPABASE_URL : 'http://localhost:54321',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'placeholder-key',
  {
    auth: {
      storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  },
);

// The demo swaps in an in-browser fake with the same shape (src/lib/demo/client.ts).
export const supabase: ReturnType<typeof realClient> = isDemo
  ? (demoClient as unknown as ReturnType<typeof realClient>)
  : realClient();

// Only refresh the session while the app is in the foreground.
if (Platform.OS !== 'web' && isSupabaseConfigured && !isDemo) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
