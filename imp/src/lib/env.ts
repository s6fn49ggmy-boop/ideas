// Public client config. EXPO_PUBLIC_ vars are inlined into the app bundle at build time.
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

// Browser demo with sample data and no server (see docs/PROGRESS.md).
export const isDemo = process.env.EXPO_PUBLIC_DEMO === '1';

export const isSupabaseConfigured =
  isDemo ||
  /^https?:\/\//.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_URL.includes('your-project-ref');

// Social sign-in is built but switched off until the providers are set up in
// Supabase (and an Apple Developer account exists). Flip these on then.
export const AUTH_PROVIDERS = {
  apple: false,
  google: false,
};
