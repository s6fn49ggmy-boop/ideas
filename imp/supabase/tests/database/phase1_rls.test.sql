-- Phase 1 database tests. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

-- Test users
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'ada@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com'),
  ('33333333-3333-3333-3333-333333333333', 'kid@example.com');

-- Every public table has RLS on.
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0, 'every public table has row level security enabled');

-- ── Act as Ada ──
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select lives_ok(
  $$ insert into public.profiles (id, handle, display_name, type, city)
     values ('11111111-1111-1111-1111-111111111111', 'ada.builds', 'Ada Obi', 'business', 'London') $$,
  'a user can create their own profile');

select throws_ok(
  $$ insert into public.profiles (id, handle, display_name)
     values ('22222222-2222-2222-2222-222222222222', 'notben', 'Not Ben') $$,
  '42501', null, 'a user cannot create a profile for someone else');

select throws_ok(
  $$ update public.profiles set verified_person = true where id = auth.uid() $$,
  '42501', null, 'a user cannot mark themselves verified');

select throws_ok(
  $$ update public.profiles set is_minor = false where id = auth.uid() $$,
  '42501', null, 'a user cannot change their own age flag');

select throws_ok(
  $$ insert into public.profiles (id, handle, display_name, verified_person)
     values ('11111111-1111-1111-1111-111111111111', 'x', 'x', true) $$,
  '42501', null, 'a user cannot insert trust fields');

select lives_ok(
  $$ update public.profiles set bio = 'Building a coffee cart' where id = auth.uid() $$,
  'a user can edit their own bio');

select throws_ok(
  $$ update public.profiles set handle = 'Bad Handle!' where id = auth.uid() $$,
  '23514', null, 'handles must be lowercase letters, numbers, dots or underscores');

-- ── Act as Ben ──
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
insert into public.profiles (id, handle, display_name) values
  ('22222222-2222-2222-2222-222222222222', 'ben.runs', 'Ben');

select is(
  (select count(*)::int from public.profiles where handle = 'ada.builds'),
  1, 'signed-in users can read other profiles');

update public.profiles set bio = 'hacked' where handle = 'ada.builds';
select is(
  (select bio from public.profiles where handle = 'ada.builds'),
  'Building a coffee cart', 'a user cannot edit someone else''s profile');

select is_empty(
  $$ select * from public.blocks $$, 'blocks are not readable by users yet');
select throws_ok(
  $$ insert into public.follows (follower, followee)
     values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111') $$,
  '42501', null, 'tables for later phases stay closed');

select is(
  (select posts::int from public.profile_stats('11111111-1111-1111-1111-111111111111')),
  0, 'profile_stats returns counts');

-- ── Server-side setup (service role bypasses RLS) ──
reset role;
insert into public.profiles (id, handle, display_name, is_minor, verified_person) values
  ('33333333-3333-3333-3333-333333333333', 'kid.draws', 'Kid', true, true);
update public.profiles set verified_person = true
  where id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

select ok(public.can_dm('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222'),
  'two verified adults can DM');
select ok(not public.can_dm('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333'),
  'an adult cannot DM a minor');
select ok(not public.can_dm('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111'),
  'a minor cannot DM an adult');

-- Ada blocks Ben
insert into public.blocks (blocker, blocked) values
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

select ok(not public.can_dm('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222'),
  'blocked users cannot DM');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
select is(
  (select count(*)::int from public.profiles where handle = 'ada.builds'),
  0, 'a blocked user cannot see the blocker''s profile');
select is_empty(
  $$ select * from public.profile_stats('11111111-1111-1111-1111-111111111111') $$,
  'a blocked user cannot read the blocker''s stats');

select * from finish();
rollback;
