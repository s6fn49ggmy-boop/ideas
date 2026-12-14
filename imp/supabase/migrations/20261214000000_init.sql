-- Imp: first migration (Phase 1 – Foundation)
-- Built from supabase/schema.sql. Every table has RLS on. A table with RLS on and
-- no policy is closed to the app (deny by default), so tables for later phases
-- stay locked until their phase adds policies.

create extension if not exists "pgcrypto" with schema extensions;

-- Helpers that RLS policies call live in a schema the API doesn't expose.
create schema if not exists private;
grant usage on schema private to authenticated;

-- ───────────── Profiles ─────────────
create type public.person_type as enum ('business','creative','athlete','influencer','brand');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9._]{3,24}$'),
  display_name text not null check (char_length(display_name) between 1 and 50),
  type public.person_type not null default 'creative',
  uni text check (char_length(uni) <= 80),
  city text check (char_length(city) <= 80),
  country text check (char_length(country) <= 80),
  lat double precision,              -- city-level only, never exact
  lng double precision,
  show_on_globe boolean not null default true,
  bio text check (char_length(bio) <= 280),
  looking_for text check (char_length(looking_for) <= 140),
  can_help_with text check (char_length(can_help_with) <= 140),
  interests text[] not null default '{}' check (cardinality(interests) <= 8),
  avatar_url text,
  cover_url text,
  -- Set by the verification provider (server side), never by the user.
  is_minor boolean not null default false,
  verified_person boolean not null default false,
  linked_accounts boolean not null default false,
  proven_results boolean not null default false,
  imp_plus boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function private.touch_updated_at();

-- ───────────── Social graph ─────────────
create table public.follows (
  follower uuid references public.profiles on delete cascade,
  followee uuid references public.profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (follower, followee),
  check (follower <> followee)
);
create index on public.follows (followee);

create type public.connect_status as enum ('pending','accepted','declined');
create table public.connects (
  id uuid primary key default gen_random_uuid(),
  requester uuid references public.profiles on delete cascade,
  addressee uuid references public.profiles on delete cascade,
  note text check (char_length(note) <= 200),
  status public.connect_status not null default 'pending',
  created_at timestamptz default now(),
  unique (requester, addressee),
  check (requester <> addressee)
);
create index on public.connects (addressee);

create table public.blocks (
  blocker uuid references public.profiles on delete cascade,
  blocked uuid references public.profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
create index on public.blocks (blocked);

-- ───────────── Posts ─────────────
create type public.post_kind as enum ('post','result','opportunity','looking_for');
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references public.profiles on delete cascade,
  kind public.post_kind not null default 'post',
  caption text check (char_length(caption) <= 500),
  media_url text,
  media_type text check (media_type in ('photo','video')),
  dual_url text,                      -- second (front) camera image for dual posts
  duration_s numeric,
  filter text,
  overlay_text text,
  overlay_style text,
  sound_id uuid,
  result_amount text,                 -- shown only when proof approved
  result_proof_approved boolean default false,
  tags text[] default '{}',
  created_at timestamptz default now()
);
create index on public.posts (author, created_at desc);
create index on public.posts using gin (tags);

create table public.reactions (
  post_id uuid references public.posts on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  emoji text not null check (emoji in ('❤️','😍','🔥','🤩','🙌')),
  created_at timestamptz default now(),
  primary key (post_id, user_id)       -- one reaction per user per post
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts on delete cascade,
  author uuid references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz default now()
);

create table public.saves (
  post_id uuid references public.posts on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  primary key (post_id, user_id)
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  author uuid references public.profiles on delete cascade,
  media_url text not null,
  overlay_text text,
  expires_at timestamptz not null default now() + interval '24 hours'
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  subject uuid references public.profiles on delete cascade,
  author uuid references public.profiles on delete cascade,
  body text not null check (char_length(body) <= 240),
  approved boolean default false,
  created_at timestamptz default now()
);

-- ───────────── Chats ─────────────
create type public.chat_kind as enum ('dm','group','channel');
create table public.chats (
  id uuid primary key default gen_random_uuid(),
  kind public.chat_kind not null,
  name text,
  is_adult_only boolean not null default false,  -- money/brand groups & channels
  created_by uuid references public.profiles,
  created_at timestamptz default now()
);

create table public.chat_members (
  chat_id uuid references public.chats on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  muted boolean default false,
  last_read_at timestamptz,
  primary key (chat_id, user_id)
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references public.chats on delete cascade,
  name text not null,
  is_afters boolean default false
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references public.chats on delete cascade,
  topic_id uuid references public.topics on delete cascade,
  sender uuid references public.profiles on delete cascade,
  body text,                          -- for E2EE DMs this becomes ciphertext
  vanish boolean default false,
  created_at timestamptz default now()
);
create index on public.messages (chat_id, created_at);

-- ───────────── Afters ─────────────
create table public.afters (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references public.chats on delete cascade,   -- hosting group
  host uuid references public.profiles,
  title text not null,
  starts_at timestamptz not null,
  city text,
  area text,                         -- shown before RSVP
  venue text,                        -- shown after RSVP
  lat double precision,
  lng double precision,
  capacity int,
  is_online boolean default false,
  created_at timestamptz default now()
);

create table public.rsvps (
  afters_id uuid references public.afters on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (afters_id, user_id)
);

-- ───────────── Safety ─────────────
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid references public.profiles,
  target_type text check (target_type in ('profile','post','comment','message','chat','afters')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz default now()
);

-- ───────────── Row Level Security ─────────────
alter table public.profiles enable row level security;
alter table public.follows enable row level security;
alter table public.connects enable row level security;
alter table public.blocks enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;
alter table public.saves enable row level security;
alter table public.stories enable row level security;
alter table public.testimonials enable row level security;
alter table public.chats enable row level security;
alter table public.chat_members enable row level security;
alter table public.topics enable row level security;
alter table public.messages enable row level security;
alter table public.afters enable row level security;
alter table public.rsvps enable row level security;
alter table public.reports enable row level security;

-- Policy helpers. These are SECURITY DEFINER so they can see the blocks table,
-- which callers can't read directly (otherwise a block check inside a policy
-- would always see zero rows and do nothing).
create or replace function private.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.blocks
    where (blocker = a and blocked = b) or (blocker = b and blocked = a)
  );
$$;

-- Under-18 rule: a DM is only allowed between two verified people of the same
-- age band (adult–adult or minor–minor) who haven't blocked each other.
-- Enforce this in the Edge Function that creates DMs too (Phase 4).
create or replace function public.can_dm(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select pa.verified_person and pb.verified_person and pa.is_minor = pb.is_minor
    from public.profiles pa, public.profiles pb
    where pa.id = a and pb.id = b
  ), false)
  and not private.is_blocked_between(a, b)
  and a <> b;
$$;

revoke execute on function private.is_blocked_between(uuid, uuid) from public, anon;
grant execute on function private.is_blocked_between(uuid, uuid) to authenticated;
revoke execute on function public.can_dm(uuid, uuid) from public, anon;
grant execute on function public.can_dm(uuid, uuid) to authenticated;

-- Profiles: signed-in users can read anyone who hasn't blocked them (and who
-- they haven't blocked). You can only create and edit your own row.
create policy "read profiles" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or not private.is_blocked_between(id, (select auth.uid())));
create policy "create own profile" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Column privileges: users may only write the fields they own. Trust fields
-- (is_minor, verified_person, linked_accounts, proven_results, imp_plus) are
-- written by the server with the service role only.
revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, handle, display_name, type, uni, city, country, lat, lng, show_on_globe,
              bio, looking_for, can_help_with, interests, avatar_url, cover_url)
  on public.profiles to authenticated;
grant update (handle, display_name, type, uni, city, country, lat, lng, show_on_globe,
              bio, looking_for, can_help_with, interests, avatar_url, cover_url)
  on public.profiles to authenticated;

-- Posts: readable by signed-in users unless either side blocked the other;
-- only the author writes. (Phase 2 adds "verified to post".)
create policy "read posts" on public.posts for select to authenticated
  using (not private.is_blocked_between(author, (select auth.uid())));
create policy "write own posts" on public.posts for all to authenticated
  using (author = (select auth.uid())) with check (author = (select auth.uid()));

-- Messages: only members of the chat can read or send.
create policy "members read messages" on public.messages for select to authenticated
  using (exists (select 1 from public.chat_members m
                 where m.chat_id = messages.chat_id and m.user_id = (select auth.uid())));
create policy "members send messages" on public.messages for insert to authenticated
  with check (sender = (select auth.uid()) and exists (
    select 1 from public.chat_members m
    where m.chat_id = messages.chat_id and m.user_id = (select auth.uid())));

-- Profile stats (followers, connects, posts) as one call, so the profile screen
-- can show counts without opening the follows/connects tables to everyone.
create or replace function public.profile_stats(p uuid)
returns table (followers bigint, following bigint, connects bigint, posts bigint)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*) from public.follows where followee = p),
    (select count(*) from public.follows where follower = p),
    (select count(*) from public.connects
      where status = 'accepted' and (requester = p or addressee = p)),
    (select count(*) from public.posts where author = p)
  where auth.uid() is not null
    and not private.is_blocked_between(p, auth.uid());
$$;
revoke execute on function public.profile_stats(uuid) from public, anon;
grant execute on function public.profile_stats(uuid) to authenticated;

-- Tables still closed (RLS on, no policies) until their phase:
--   follows, connects, blocks, reactions, comments, saves, stories, testimonials (Phase 2/5)
--   chats, chat_members, topics (Phase 4) · afters, rsvps (Phase 6) · reports (Phase 7)

-- ───────────── Storage: avatars ─────────────
-- Public-read bucket. Each user may only write inside a folder named after
-- their own user id: avatars/<uid>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do nothing;

create policy "avatar read own folder" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar update own folder" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
