# First prompt to paste into Codex

Copy everything in the box below into Codex once this folder is open as your project.

```
You're building Imp, a real iOS and Android app. Read AGENTS.md and docs/SPEC.md first, then open design/imp-demo.html in a browser and click through it. It's the visual reference for every screen.

Start with Phase 1 (Foundation) only:
1. Create an Expo + TypeScript app with expo-router in this repo.
2. Add the design tokens from design/tokens.json as a theme, and load the Inter Tight font.
3. Build the floating glass dock nav (Globe, Feed, white + pill, Chats, avatar) with placeholder screens.
4. Set up Supabase: turn supabase/schema.sql into the first migration, and add a client using env vars.
5. Add sign-up and sign-in (email to start, with Apple and Google ready to add), then onboarding (name, handle, type of person, city, uni optional, bio, looking for).
6. Build the Profile screen to match the prototype (glass sheet, huge name, stats, @tag pills, carousel placeholder) and an Edit Profile screen.

Rules: follow AGENTS.md exactly. No lime green. RLS on every table. Don't start Phase 2 until Phase 1 runs on a phone.
When you need something from me (a Supabase URL and key, etc.), stop and tell me exactly what to get and where.
Finish by writing docs/PROGRESS.md with what works and how to run it.
```

## After that

When Phase 1 works on your phone, send Codex:

```
Phase 1 works. Read docs/PROGRESS.md and start Phase 2 (Posting and feed) from docs/SPEC.md. Match the feed cards and post view in design/imp-demo.html.
```

Then do the same for each phase.
