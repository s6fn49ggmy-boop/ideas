import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUserId } from '@/features/auth/session';
import { isDemo } from '@/lib/env';
import type { ProfileRow, ProfileStats, ProfileWritable } from '@/lib/models';
import { supabase } from '@/lib/supabase';

export const profileKeys = {
  me: (uid: string | null) => ['profile', 'me', uid] as const,
  byHandle: (handle: string) => ['profile', 'handle', handle] as const,
  stats: (id: string) => ['profile', 'stats', id] as const,
};

/** Your own profile, or null if you haven't finished onboarding. */
export function useMyProfile() {
  const uid = useUserId();
  return useQuery({
    queryKey: profileKeys.me(uid),
    enabled: !!uid,
    queryFn: async (): Promise<ProfileRow | null> => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', uid!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useProfileByHandle(handle: string) {
  return useQuery({
    queryKey: profileKeys.byHandle(handle),
    queryFn: async (): Promise<ProfileRow | null> => {
      const { data, error } = await supabase.from('profiles').select('*').eq('handle', handle).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useProfileStats(id: string | undefined) {
  return useQuery({
    queryKey: profileKeys.stats(id ?? ''),
    enabled: !!id,
    queryFn: async (): Promise<ProfileStats> => {
      const { data, error } = await supabase.rpc('profile_stats', { p: id! });
      if (error) throw error;
      const row = data?.[0];
      return {
        followers: Number(row?.followers ?? 0),
        following: Number(row?.following ?? 0),
        connects: Number(row?.connects ?? 0),
        posts: Number(row?.posts ?? 0),
      };
    },
  });
}

/** Is this handle free? (Your own current handle counts as free.) */
export async function isHandleAvailable(handle: string, myId?: string | null): Promise<boolean> {
  const { data, error } = await supabase.from('profiles').select('id').eq('handle', handle).maybeSingle();
  if (error) throw error;
  return !data || data.id === myId;
}

function friendlyDbError(e: { code?: string; message: string }): Error {
  if (e.code === '23505') return new Error('That handle was just taken. Try another.');
  if (e.code === '23514') return new Error('Something’s too long or in the wrong format.');
  if (e.code === '42501') return new Error('You can’t change that.');
  return new Error(e.message);
}

export function useCreateProfile() {
  const uid = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (fields: Partial<ProfileWritable> & Pick<ProfileWritable, 'handle' | 'display_name'>) => {
      const { data, error } = await supabase
        .from('profiles')
        .insert({ id: uid!, ...fields })
        .select('*')
        .single();
      if (error) throw friendlyDbError(error);
      return data;
    },
    onSuccess: (row) => qc.setQueryData(profileKeys.me(uid), row),
  });
}

export function useUpdateProfile() {
  const uid = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (fields: Partial<ProfileWritable>) => {
      const { data, error } = await supabase.from('profiles').update(fields).eq('id', uid!).select('*').single();
      if (error) throw friendlyDbError(error);
      return data;
    },
    onSuccess: (row) => {
      qc.setQueryData(profileKeys.me(uid), row);
      qc.invalidateQueries({ queryKey: ['profile', 'handle'] });
    },
  });
}

/** People to meet: newest profiles that aren't you. (Phase 5 replaces this with real matching.) */
export function useNewPeople() {
  const uid = useUserId();
  return useQuery({
    queryKey: ['profile', 'new', uid],
    enabled: !!uid,
    queryFn: async (): Promise<ProfileRow[]> => {
      const { data, error } = await supabase
        .from('profiles').select('*').neq('id', uid!).order('created_at', { ascending: false }).limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });
}

/** Upload a picked image to avatars/<uid>/<time>.<ext> and return its public URL. */
export async function uploadAvatar(
  uid: string, uri: string, mimeType?: string | null, base64?: string | null,
): Promise<string> {
  // The demo has no storage: keep the picture in the profile itself.
  if (isDemo) return base64 ? `data:${mimeType ?? 'image/jpeg'};base64,${base64}` : uri;
  const contentType = mimeType ?? 'image/jpeg';
  const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
  const body = await (await fetch(uri)).arrayBuffer();
  const path = `${uid}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('avatars').upload(path, body, { contentType });
  if (error) throw new Error(error.message);
  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}
