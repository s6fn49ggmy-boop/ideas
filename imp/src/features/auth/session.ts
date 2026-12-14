import type { Session } from '@supabase/supabase-js';
import { useEffect } from 'react';
import { create } from 'zustand';

import { isSupabaseConfigured } from '@/lib/env';
import { supabase } from '@/lib/supabase';

type SessionState = {
  session: Session | null;
  /** True once we've read any saved session from storage. */
  ready: boolean;
};

export const useSessionStore = create<SessionState>(() => ({
  session: null,
  ready: !isSupabaseConfigured,
}));

export const useSession = () => useSessionStore((s) => s.session);
export const useUserId = () => useSessionStore((s) => s.session?.user.id ?? null);

/** Mount once at the root: loads the saved session and follows sign-ins and sign-outs. */
export function useSessionListener() {
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) useSessionStore.setState({ session: data.session, ready: true });
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      useSessionStore.setState({ session, ready: true });
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
}
