-- NOTE: this is the original starting sketch. The real schema is in supabase/migrations/,
-- which fixes a few things (see docs/PROGRESS.md). Edit migrations, not this file.

-- Imp: starting database schema (Supabase / Postgres)
-- A starting point. Turn into migrations under supabase/migrations/.
-- Every table has RLS enabled. Policies below are a first pass; tighten as features land.

create extension if not exists "pgcrypto";

-- ───────────── Profiles ─────────────
create type person_type as enum ('business','creative','athlete','influencer','brand');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9._]{3,24}$'),
  display_name text not null,
  type person_type not null default 'creative',
  uni text,
  city text,
  country text,
  lat double precision,              -- city-level only, never exact
  lng double precision,
  show_on_globe boolean not null default true,
  bio text check (char_length(bio) <= 280),
  looking_for text,
  can_help_with text,
  avatar_url text,
  cover_url text,
  is_minor boolean not null default false,       -- set from verified age, not self-declared
  verified_person boolean not null default false,
  linked_accounts boolean not null default false,
  proven_results boolean not null default false,
  imp_plus boolean not null default false,
  created_at timestamptz not null default now()
);

-- ───────────── Social graph ─────────────
create table follows (
  follower uuid references profiles on delete cascade,
  followee uuid references profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (follower, followee),
  check (follower <> followee)
);

create type connect_status as enum ('pending','accepted','declined');
create table connects (
  id uuid primary key default gen_random_uuid(),
  requester uuid references profiles on delete cascade,
  addressee uuid references profiles on delete cascade,
  note text check (char_length(note) <= 200),
  status connect_status not null default 'pending',
  created_at timestamptz default now(),
  unique (requester, addressee)
);

create table blocks (
  blocker uuid references profiles on delete cascade,
  blocked uuid references profiles on delete cascade,
  primary key (blocker, blocked)
);

-- ───────────── Posts ─────────────
create type post_kind as enum ('post','result','opportunity','looking_for');
create table posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references profiles on delete cascade,
  kind post_kind not null default 'post',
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
create index on posts (author, created_at desc);
create index on posts using gin (tags);

create table reactions (
  post_id uuid references posts on delete cascade,
  user_id uuid references profiles on delete cascade,
  emoji text not null check (emoji in ('❤️','😍','🔥','🤩','🙌')),
  created_at timestamptz default now(),
  primary key (post_id, user_id)       -- one reaction per user per post
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts on delete cascade,
  author uuid references profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz default now()
);

create table saves (
  post_id uuid references posts on delete cascade,
  user_id uuid references profiles on delete cascade,
  primary key (post_id, user_id)
);

create table stories (
  id uuid primary key default gen_random_uuid(),
  author uuid references profiles on delete cascade,
  media_url text not null,
  overlay_text text,
  expires_at timestamptz not null default now() + interval '24 hours'
);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  subject uuid references profiles on delete cascade,
  author uuid references profiles on delete cascade,
  body text not null check (char_length(body) <= 240),
  approved boolean default false,
  created_at timestamptz default now()
);

-- ───────────── Chats ─────────────
create type chat_kind as enum ('dm','group','channel');
create table chats (
  id uuid primary key default gen_random_uuid(),
  kind chat_kind not null,
  name text,
  is_adult_only boolean not null default false,  -- money/brand groups & channels
  created_by uuid references profiles,
  created_at timestamptz default now()
);

create table chat_members (
  chat_id uuid references chats on delete cascade,
  user_id uuid references profiles on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  muted boolean default false,
  last_read_at timestamptz,
  primary key (chat_id, user_id)
);

create table topics (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats on delete cascade,
  name text not null,
  is_afters boolean default false
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats on delete cascade,
  topic_id uuid references topics on delete cascade,
  sender uuid references profiles on delete cascade,
  body text,                          -- for E2EE DMs this becomes ciphertext
  vanish boolean default false,
  created_at timestamptz default now()
);
create index on messages (chat_id, created_at);

-- ───────────── Afters ─────────────
create table afters (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats on delete cascade,   -- hosting group
  host uuid references profiles,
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

create table rsvps (
  afters_id uuid references afters on delete cascade,
  user_id uuid references profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (afters_id, user_id)
);

-- ───────────── Safety ─────────────
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid references profiles,
  target_type text check (target_type in ('profile','post','comment','message','chat','afters')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz default now()
);

-- ───────────── Row Level Security (first pass) ─────────────
alter table profiles enable row level security;
alter table follows enable row level security;
alter table connects enable row level security;
alter table blocks enable row level security;
alter table posts enable row level security;
alter table reactions enable row level security;
alter table comments enable row level security;
alter table saves enable row level security;
alter table stories enable row level security;
alter table testimonials enable row level security;
alter table chats enable row level security;
alter table chat_members enable row level security;
alter table topics enable row level security;
alter table messages enable row level security;
alter table afters enable row level security;
alter table rsvps enable row level security;
alter table reports enable row level security;

-- Profiles: anyone signed in can read; you can only edit yourself.
create policy "read profiles" on profiles for select to authenticated using (true);
create policy "edit own profile" on profiles for update to authenticated using (id = auth.uid());

-- Posts: readable by signed-in users unless blocked; only author writes.
create policy "read posts" on posts for select to authenticated
  using (not exists (select 1 from blocks b where (b.blocker = posts.author and b.blocked = auth.uid())));
create policy "write own posts" on posts for all to authenticated using (author = auth.uid()) with check (author = auth.uid());

-- Messages: only members of the chat can read or send.
create policy "members read messages" on messages for select to authenticated
  using (exists (select 1 from chat_members m where m.chat_id = messages.chat_id and m.user_id = auth.uid()));
create policy "members send messages" on messages for insert to authenticated
  with check (sender = auth.uid() and exists (select 1 from chat_members m where m.chat_id = messages.chat_id and m.user_id = auth.uid()));

-- Under-18 rule (enforce in an Edge Function that creates DMs too):
-- an adult may not start or join a DM with a minor, and minors cannot join is_adult_only chats.
create or replace function can_dm(a uuid, b uuid) returns boolean language sql stable as $$
  select (select is_minor from profiles where id = a) = (select is_minor from profiles where id = b)
     and not exists (select 1 from blocks where (blocker = a and blocked = b) or (blocker = b and blocked = a));
$$;

-- TODO for the agent: add policies for every remaining table before shipping any feature that uses it.
