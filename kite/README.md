# Kite

Meet people IRL. Keep them.

Kite is an open-source social app front end built around real-life meetups. You connect with people you actually meet (scan their QR code), find **Afters** (small events) near you on a 3D globe, and see what your **worlds** (interests like run clubs, fashion and founders) are up to.

It runs in any browser and can be added to your iPhone Home Screen, where it opens full screen like a normal app and works offline. It's plain HTML, CSS and JavaScript with no framework. Your account and data are saved in the browser on your device. Everyone else is a friendly demo bot that sparks your posts, replies, accepts your connect requests, answers DMs and joins your Afters, so the app feels alive before there's a real server.

## What it does

**Home: Connects / For You / Explore**
- **For You**: full-screen posts you swipe through. Double-tap to spark ✦. The side rail has the author (tap + to connect), sparks, comments, saves and a ⋯ menu. Each post shows the author's role, city and mutual connects, its world, and the After it was taken at.
- **Why you're seeing this**: the ⋯ menu explains the ranking ("You often watch and spark Run clubs posts", "3 mutual connects with Maya", "Based near you"), and you can say Not interested or hide someone.
- For You learns from you: how long you watch, what you spark, the Afters you join and what you mark Not interested.
- **Connects**: a stories row (starting with My QR), then posts from people you're connected to. Each shows where you met ("met at Founder night"), with Message buttons and "Maya is going to…" After cards.
- **Explore**: search people, worlds and Afters; filter chips for each world; Afters near you; people you might know; worlds; and a Trending grid.

**Afters**
- A dotted 3D globe you can drag, pinch and zoom, with pins for Afters, your connects and you. Nearby pins merge into clusters, and tapping a cluster zooms in or lists what's there.
- A swipeable card row that flies the globe to each After, with an I'm going button
- Filters for Everyone, Connects, This week and Going, plus a List view
- An After page with date and place, how far away it is, who's going (and who you know), adding it to your calendar (.ics), opening the map, sharing, and the After's group chat
- **Host an After** with a cover photo, date, time, place, city and world. Bots join it and say hi in the chat.

**Inbox**
- One-to-one chats and After group chats, with All, Connects and Afters filters
- Photos, **voice notes** (record and play back with a waveform), a typing indicator and day separators
- **Only your connects can message you.** Connect requests show as a banner ("2 people want to connect · both from Founder night"), with Accept and Decline on the Requests page.
- Activity: sparks, comments, accepted connects and people joining your Afters

**Profile**
- Your card: photo, role and organisation, city, bio, worlds, and Connects / Sparks / Afters hosted stats
- Edit card and **Share my QR**. Scanning someone's QR opens their profile and offers to connect, and remembers that you met by scanning their QR.
- Other people's profiles show where you met, your mutual connects, and Connect and Message buttons
- Tabs for Posts, Afters and Saved (or Threads on other people's profiles)

**Also**
- **Threads**: text conversations with replies, filtered by world
- **Stories**: text-on-gradient or photo stories, a full-screen viewer, and replies or emoji reactions sent as DMs
- **Worlds**: a page for each interest with its posts, Afters and people, and Join / Joined
- **Settings**: manage your interests, unhide people, export and import a backup, reset the demo and log out
- Several accounts can live on one device
- Phone-first layout. On a desktop it sits in a centred column over a blurred version of whatever you're looking at.

## Sign-up

Sign-up is switched off for now: the app opens straight into a demo account (Alex Morgan). To bring back the welcome and onboarding screens, set `SIGNUP_ENABLED = true` in `src/app.js` and rebuild.

## Files

| File | What it is |
|---|---|
| `src/style.css` | The design system (dark glass UI) |
| `src/data.js` | Seed data, the `api` object and the demo bots (`sim`) |
| `src/app.js` | All the screens, routing and interactions |
| `src/globe.js` | The dotted globe (canvas, pins, clustering, gestures) |
| `src/qr.js` | A small QR code encoder that outputs styled SVG |
| `assets/` | The globe's land dots, plus any photos you add |
| `build.py` | Builds everything into one `index.html` |

## Adding your own photos

The app ships with no photos. Posts, Afters and people cards show generated gradient artwork, and people show their initials. To use real photos, put JPGs in `assets/` named after the keys in `src/data.js` and run `python3 build.py`:

- `av-maya.jpg`: Maya's avatar (same pattern for kai, ade, jess, leon, nia, theo, zara)
- `pp-maya.jpg`: Maya's tall portrait for people cards and her profile
- `p1018.jpg`, `p669.jpg` and so on: post and After photos (search `a:p` in `src/data.js`)

Photos people upload inside the app always show as real photos.

## Connecting a real backend

The screens never change data directly. Everything goes through the `api` object in `src/data.js` (`createPost`, `toggleSpark`, `requestConnect`, `toggleGoing`, `hostEvent`, `send`, `forYou`, …). To connect a server, replace those method bodies with `fetch()` calls and delete the `sim` section.

## Put it on your iPhone

1. Host the `kite/` folder anywhere with HTTPS. GitHub Pages works: repo **Settings → Pages**.
2. Open it in **Safari**.
3. Tap **Share → Add to Home Screen**.

## Editing

Edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`. Change `VERSION` in `sw.js` when you ship changes so the offline cache updates.

## Credits

Land outline from Natural Earth via world-atlas. Fonts: Inter, plus Instrument Serif and JetBrains Mono (both SIL Open Font License, latin subset bundled in `assets/fonts/` so they work offline).

## Licence

MIT
