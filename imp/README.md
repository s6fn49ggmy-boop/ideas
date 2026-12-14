# Imp: starter pack

Everything a coding agent (Codex, Claude Code or a developer) needs to build Imp as a real app.

| File | What it is |
|---|---|
| `AGENTS.md` | Instructions the agent reads automatically: stack, design rules, safety rules, how to work |
| `docs/SPEC.md` | Every screen and feature, plus the 9 build phases |
| `design/imp-demo.html` | The clickable prototype. Open it in a browser |
| `design/tokens.json` | Colours, type, radii and blur for the theme |
| `supabase/schema.sql` | Starting database tables and security rules |
| `PROMPT.md` | The first message to paste into Codex |

## How to start

1. Unzip this folder.
2. Make a new GitHub repo (for example `imp-app`) and upload these files to it.
3. Open the repo in Codex.
4. Paste the prompt from `PROMPT.md`.
5. Build one phase at a time and test each on your phone with the Expo Go app before moving on.
