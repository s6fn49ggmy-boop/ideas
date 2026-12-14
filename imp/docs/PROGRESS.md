# Progress

## Phase 1: Foundation ✅ (built, waiting on a phone test)

**Done when:** you can sign up and edit your profile on a phone. Everything below works end to end against a real (local) Supabase in a browser build. It still needs a run on an actual phone with your Supabase project, which only you can do (steps below).

### What works

- **Expo app** (SDK 58, TypeScript, expo-router) in this folder.
- **Theme** read straight from `design/tokens.json`, so there is one source of truth. **Inter Tight** loads at 400–800. Black / charcoal / white only: green is kept for the online dot and purple for unread counts.
- **"imp" wordmark** with the dot on the i as its own white circle. The app name lives in `brand.json` and nowhere else.
- **Floating glass dock**: Globe, Feed, white + pill, Chats (with an unread bubble ready for Phase 4) and your avatar. It hides on inner screens (settings, edit profile, other people's profiles, create).
- **Placeholder screens** for Globe, Feed, Chats and Create, styled like the prototype.
- **Auth**: email + password sign-up and sign-in. Handles "check your inbox" if email confirmation is on. **Apple and Google sign-in are written** (`src/features/auth/api.ts`) but switched off in `src/lib/env.ts` until the accounts exist.
- **Onboarding** in 7 short steps: name → @handle (suggested from your name, checked live) → type of person → city + uni (optional) → bio, looking for, can help with → interests → photo (optional).
- **Profile** to match the prototype: your photo behind a frosted glass sheet, huge two-line name, @handle with verified tick (only once verified), bio, big stats (Followers, Connects, Posts), @tag pills, the carousel with ← → arrows (placeholder tiles until posts exist), and the "Looking for" and "Can help with" cards.
- **Other people's profiles** at `/u/<handle>`, with the Connect and Message circles (these say "arrives in a later update" for now).
- **Edit Profile**: every field, a photo upload and the live handle check.
- **Settings**: "Show me on the globe" toggle, email, verification status and log out.

### Database (Supabase)

- `supabase/migrations/20261214000000_init.sql` is the first migration, made from `supabase/schema.sql` with these fixes:
  - **Block checks now work.** The starter's block check in policies read the `blocks` table as the user, but `blocks` has no read policy, so it always saw zero rows and never blocked anything. It now goes through a `security definer` helper.
  - **Users can't set their own trust fields.** Column grants mean nobody can write `is_minor`, `verified_person`, `linked_accounts`, `proven_results` or `imp_plus` from the app. Only the server (service role) can.
  - **`can_dm` is stricter**: both people must be verified and the same age band (adult–adult or minor–minor), not blocked, and not the same person.
  - Profiles can't be read by blocked users, and signed-out visitors can't read any.
  - Added `interests`, `updated_at` and a few length checks.
  - `profile_stats()` returns the counts without opening `follows`/`connects` to everyone.
  - An `avatars` storage bucket where each user can only write inside their own folder.
- Tables for later phases have RLS on with **no policies**, so they are fully closed until their phase opens them.

### Tests

| Command | What it checks | Result |
|---|---|---|
| `npm test` | Handles, interests, tags, counts, profile validation (12 tests) | ✅ pass |
| `npm run test:db` | RLS on every table, own-profile only, can't self-verify or change age, blocking, under-18 DM rule (19 tests) | ✅ pass on local Supabase |
| `npm run typecheck`, `npm run lint`, `npx expo-doctor` | Types, lint, Expo config | ✅ clean |

I also checked through the real Supabase API that a user can't upload into someone else's avatar folder, can't change `is_minor`, and that signed-out visitors get no profiles.

## How to run it on your phone

You need: a computer with Node 20+, the **Expo Go** app on your phone (it must support SDK 58), and a free Supabase account.

1. **Make a Supabase project** at supabase.com. Then in the dashboard:
   - **Project Settings → API**: copy the **Project URL** and the **anon / publishable key**.
   - **Authentication → Sign In / Providers → Email**: turn **Confirm email** off for now (it's easier for testing; turn it back on before launch).
2. **In this folder**, copy `.env.example` to `.env` and paste in the two values.
3. **Install and set up the database:**
   ```bash
   npm install
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push        # applies supabase/migrations
   ```
4. **Start the app:** `npx expo start`, then scan the QR code with your phone's camera (iPhone) or the Expo Go app (Android).
5. Sign up, go through onboarding, then open your profile and tap **Edit Profile**.

Want to run everything locally instead? With Docker running: `npx supabase start`, then put the local URL and anon key it prints into `.env`.

## What I need from you

- **Supabase project URL and anon key** (step 1 above). Never send me or commit the `service_role` key.
- **A phone test** of the steps above. Tell me anything that looks off compared to `design/imp-demo.html`.
- Later, not yet: an Apple Developer account (for Sign in with Apple and the App Store) and a Google Cloud OAuth client (for Google sign-in). When you have them, enable the providers in Supabase and flip them on in `src/lib/env.ts`.

## Known gaps and decisions

- **Android glass** uses a solid translucent charcoal instead of a live blur. Live blur on Android needs extra setup per screen and slows scrolling on older phones. iOS and web blur for real.
- **Follow suggestions** in onboarding (from the spec) need follows, so they come in Phase 2.
- **City** is free text for now. Phase 3 turns it into a city-level lat/lng for the globe.
- **Password reset** isn't built yet (it needs deep-link handling). Add it before launch.
- Sessions are stored with AsyncStorage (Supabase's default for Expo). We can move to encrypted storage later.

## Next: Phase 2 (Posting and feed)

Camera (single), upload, basic edit (trim, filter, text), the posts table policies, the feed with rounded cards, the post view, likes and reactions, comments, saves and follows.

## Browser demo

`npm run demo:build` makes `dist-demo/index.html`: the whole app as one page that runs on sample data in the browser, with no Supabase. It's for showing people the look and flow, not for real accounts.

- Turned on by `EXPO_PUBLIC_DEMO=1`, which swaps the Supabase client for an in-browser stand-in (`src/lib/demo/`) that keeps the same rules (unique handles, own profile only, no trust fields).
- Has six sample people, a "Look around as a sample account" button, and "Reset demo" in Settings.
- Data stays in that browser's local storage.

Changes that came with it and help the real app too:
- An in-app glass dialog (`showDialog`) replaces `Alert`, which does nothing on web.
- A "People to meet" row on the Globe screen links to other profiles. For now it shows the newest people; Phase 5 swaps in real matching.
