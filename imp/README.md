# Imp

A verified social network for young people building things. Expo (React Native) + Supabase.

**Status:** Phase 1 (Foundation) is built. See [`docs/PROGRESS.md`](docs/PROGRESS.md) for what works and how to run it on your phone.

| Path | What it is |
|---|---|
| `AGENTS.md` | Rules for whoever (or whatever) codes on this: stack, design, safety |
| `docs/SPEC.md` | Every screen and feature, plus the 9 build phases |
| `docs/PROGRESS.md` | What's built, how to run it, what's next |
| `design/imp-demo.html` | The clickable prototype. Open it in a browser |
| `design/tokens.json` | Colours, type, radii and blur. The app reads this directly |
| `supabase/migrations/` | The database. `schema.sql` is the original starting sketch |
| `supabase/tests/` | Database security tests |
| `src/` | The app |
| `PROMPT.md` | The prompts for kicking off each phase |

## Quick start

```bash
cp .env.example .env    # add your Supabase URL and anon key
npm install
npx expo start          # scan the QR code with Expo Go
```
