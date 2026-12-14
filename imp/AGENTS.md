# AGENTS.md: Imp

Instructions for the coding agent working in this repo. Read this file and `docs/SPEC.md` before writing any code.

## What Imp is

Imp is a verified social network for young people who are building things: side hustlers, small creators, founders, athletes and creatives. People post short videos and photos about what they're trying, connect with people on a similar path, and meet up in person at **Afters** (events). The home screen is a **3D globe** showing your people and Afters around the world.

`design/imp-demo.html` is a clickable prototype of the whole app. Open it in a browser and treat it as the visual and interaction reference for every screen. Match it closely, but build it properly as a native app. Don't copy its single-file HTML structure.

## Stack (use these unless the owner says otherwise)

- **App:** Expo (React Native) + TypeScript, `expo-router` for navigation. One codebase for iOS and Android.
- **Backend:** Supabase (Postgres, Auth, Storage, Realtime, Edge Functions).
- **Map / globe:** Mapbox via `@rnmapbox/maps` with the globe projection and a custom dark style. Use `expo-location` for the user's location, with permission prompts and an option to only share their city.
- **Camera:** `react-native-vision-camera` for photo and video. Dual (front and back) capture can be done as two quick captures if simultaneous multi-camera isn't available on a device.
- **Video:** upload originals to Supabase Storage. Do trimming and filters in the app where practical, otherwise in an Edge Function or a media service. Keep this behind one small `media` module so it can be swapped later.
- **State and data:** TanStack Query for server data, Zustand for small local state.
- **Styling:** design tokens from `design/tokens.json`. No UI kit that fights the custom look.

## Design rules (from the prototype)

- 60-30-10 colour: 60% black (`#000`), 30% charcoal surfaces (`#141417`–`#212126`), 10% **white** accent. **No lime green anywhere.** Green only for "online" dots, purple only for unread counts.
- Frosted glass panels (blur and translucent charcoal) over images, big bold type (Inter Tight), and pill-shaped tags and buttons.
- Floating glass dock nav: Globe, Feed, white + pill (create), Chats (unread bubble), your avatar (Profile).
- Logo: lowercase "imp" wordmark. The name may change, so keep the app name in one constant.
- Minimal and sleek. Don't add clutter, extra colours or emoji icons except the emoji reaction pills on posts.

## Non-negotiables

- **Safety first.** Users can be 13+. Adults must not be able to DM under-18 accounts. Money and brand groups and channels are 18+. Build reporting and blocking from the start.
- **Everyone is verified** before they can post or message (an ID and age check through a provider such as Yoti, Persona or Stripe Identity). Never store ID documents ourselves.
- **No paywall.** Everything core is free. Imp+ is optional cosmetic and power extras that **never** boost visibility.
- Use Supabase Row Level Security on every table. No table is readable or writable without a policy.
- Location is sensitive. Default to city-level, let users hide themselves from the globe, and never show exact live location to people who aren't connected.
- Keep secrets in env vars (`.env`, not committed).

## How to work

- Build in the phases in `docs/SPEC.md`, one phase at a time. Each phase should run on a phone (Expo Go or a dev build) before you move on.
- Small, reviewable commits. Add a short note to `docs/PROGRESS.md` after each phase: what works and what's next.
- Put database changes in `supabase/migrations/`. Start from `supabase/schema.sql`.
- Write basic tests for data logic (permissions, under-18 rules, matching). UI tests are optional.
- When something needs an account, key or decision from the owner (Mapbox token, Supabase project, Apple/Google developer accounts, verification provider), stop and list exactly what's needed.

## Project layout

- `src/app/`: routes only (expo-router). `(auth)` signed out, `onboarding`, `(app)` signed in, `(app)/(tabs)` has the dock.
- `src/components/`: shared UI (Glass, Dock, Text, Button, Field, Icon, Wordmark).
- `src/features/<area>/`: data hooks (`api.ts`), pure logic (`logic.ts`, unit tested) and feature UI.
- `src/lib/`: Supabase client, env, generated database types (`database.types.ts`) and friendly aliases (`models.ts`).
- `src/theme/`: reads `design/tokens.json`. Don't hard-code colours elsewhere.
- `brand.json`: the app's name, wordmark and scheme. The only place the name lives.

## Expo notes

- This is Expo SDK 58. Expo changes a lot between SDKs, so check the docs for this version (`https://docs.expo.dev/versions/v58.0.0/`, or `https://docs.expo.dev/llms.txt`) instead of relying on memory.
- Add packages with `npx expo install <pkg>` so versions match the SDK.
- `ios/` and `android/` are generated. Never edit them by hand; configure native settings in `app.config.ts`.
- Expo Go only has its built-in native modules. Anything else (Mapbox, VisionCamera) needs a development build: `npx eas-cli@latest build --profile development`.
- TypeScript 6 doesn't load `@types/*` automatically; `tsconfig.json` lists them under `types`.

## Commands

- `npx expo start`: run the app
- `npm test`: unit tests (Jest)
- `npm run typecheck` · `npm run lint`
- `npx supabase start`: local Supabase (Docker)
- `npx supabase db reset`: re-apply migrations locally
- `npm run test:db`: database/RLS tests (pgTAP, needs local Supabase running)
- `npx supabase gen types typescript --local > src/lib/database.types.ts`: regenerate DB types after a migration
- `npx supabase db push`: apply migrations to the linked cloud project
