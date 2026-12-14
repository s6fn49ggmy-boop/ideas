# Imp: product spec

The prototype in `design/imp-demo.html` shows every screen below. This spec says what each one must do for real.

## Who it's for

UK first, then global. People aged 16–24 doing side hustles, small creators (under 10K followers), young founders and brand owners, fashion people, athletes (skiing, running, basketball), musicians, streamers, and brands looking for young talent.

**One-liner:** a social platform for people building, experimenting and figuring out how to make an unconventional life work.

## Navigation

A floating glass dock with five items: **Globe** (home) · **Feed** · **+ Create** · **Chats** · **Profile** (your avatar). The dock hides on inner screens such as an open chat, a post or someone's profile.

---

## 1. Globe (home)

- Opens **zoomed in on where the user is** (city level), on a real 3D globe (Mapbox globe projection, dark custom style with soft white coastlines and no country borders).
- Shows only **people** (avatar pins, with connects bright and everyone else dimmed) and **Afters** (event pins with the date).
- The header has the "imp" wordmark, search, find people and the activity bell.
- **Top card:** big text tabs **Globe · People · Afters**, an "N online" pill, and grouped avatar capsules ("@tobe & @dee are in UK side hustlers", "@zara +2 are going to founder night", "@mara online").
- **Gestures:** drag to spin with momentum, pinch or double-tap to zoom, and + / − / Me buttons.
- **Tap a person:** a card with name, type, city, bio, and **Message / Profile / Latest post**.
- **Tap an Afters pin:** event details and RSVP.
- **Bottom sheet:** "For you, based on where you are" (tinted Afters cards) and "People near you" (sorted by distance).
- **Travel mode:** set a city and dates. You see who's there and what Afters are on, and your connects there get notified.
- **Share my globe:** generate an image card ("5 cities · 4 countries") to save and post elsewhere.
- **Privacy:** location at city level by default, a "Show me on the globe" toggle, and exact location never shown.

## 2. Feed

- Tabs: **Connects** (people you're connected with) and **For you**.
- Vertical stack of **rounded cards** (radius about 30). Each card shows:
  - the post's photo or video full-bleed
  - top left: an avatar (or the inset photo if it's a **dual** post), the @username with a verified tick, a 3-line caption and a "+ Connect" pill
  - bottom: glass hashtag pills, plus ❤️ / 💬 / Save pills
  - post types: **Post, Result** (with "✓ £512.40" proof), **Opportunity** (with a "Pitch your idea" button) and **Looking for**
  - Afters appear in the feed as poster cards with a big date and RSVP.
- **Single tap** opens the full post. **Double-tap** likes, with a heart animation.
- **Full post view:** full-bleed media, inset and caption top-right, hashtags, **emoji reaction pills** (❤️ 😍 🔥 🤩 🙌, one reaction per user), comments, share and save, and an "Add comments" bar.

## 3. Create (camera)

- **Single** mode by default. **Dual** mode (BeReal-style front and back) is a separate toggle.
- Tap the shutter for a photo, hold it for a video (max 30s at launch). There's also flip, flash and upload from the gallery.
- **Edit:** trim (start/end), filters (None, Night, Mono, Warm, Neon, Fade), text overlay (box / plain / white style, top / middle / bottom) and a **sound** from the Imp library mixed with the original audio.
- **Post:** caption with #tags, post type, and "also share to story". Stories last 24h.

## 4. Chats (Telegram-style)

- A row of **stories / online now** (rounded-square avatars, green online dot), then folders **All · Personal · Groups · Channels**.
- **DMs:** end-to-end encrypted (plan the E2EE phase properly, using the Signal protocol or an audited library), read ticks, and a **vanish mode** that deletes messages after they're seen. Message requests only come from verified users.
- **Groups with topics:** like Telegram forum groups, each topic is its own chat. The **Afters** topic lists the group's events with RSVP. Anyone can create a group (free).
- **Channels:** broadcast-only, subscribe or mute.
- Moderation tools: report, block, admin roles, slow mode and member approval.

## 5. Profile

- The person's image fills the background behind a **frosted glass sheet**.
- **Huge name** (two lines), @handle and verified tick, then a **Connect** circle (connected state) and a **Message** circle.
- Bio, **big stats** (Followers, Connects, Posts) and **@tag pills** (type, uni, city, interests).
- Follow and mutuals ("3 mutuals" opens the list), a **photo/video carousel** with ← → arrows, and a **"Looking for"** card.
- **A quote from someone who knows them** (testimonials: a connect can write one, and the owner approves it before it shows).
- "Afters near them" and, on your own profile, Saved posts.
- **Profile fields:** name, handle, type of person (Business / Creative / Athlete / Influencer / Brand), uni (optional), based in (city), bio, looking for, can help with.

## 6. Connects, follows and matching

- **Follow** is one-way. **Connect** is mutual, LinkedIn-style, and the request includes a note.
- "People on your path" matching scores **what you're building, what you need and what you can help with**, plus city, shared groups and mutuals. **Never** follower counts. Start rules-based, and log interactions so it can learn later.
- Activity: likes, comments, follows ("Follow back"), connect requests (Accept), Afters reminders and reposts.

## 7. Afters (events)

- Any group member can host. Fields: title, date and time, venue (shown as a city plus area until you RSVP), group, and capacity.
- RSVP, going count, a reminder the day before, and a pin on the globe.
- Paid tickets later (small fee, Stripe), with free Afters staying free.

## 8. Trust and safety

- Verification at sign-up: an ID and age check through a provider. Badges for **Verified person**, **Linked accounts** (Instagram / TikTok / YouTube) and **Proven results** (payout proof reviewed).
- Under-18s: adults can't DM them, money groups and channels are 18+, and no targeted ads.
- Report and block everywhere, a moderation queue (an admin web page is fine), and rate limits on DMs and connect requests.
- Comply with the UK Online Safety Act and the Children's Code. Have this reviewed before launch.

## 9. Money (later, never a paywall)

- **Imp+** (optional): profile themes, globe styles, deeper stats, longer videos, multi-trip travel and a supporter badge. It never boosts reach.
- **Brands:** a brand dashboard to find verified creators, opportunities in the feed, and a small cut of deals paid through Imp.
- **Afters tickets:** a small fee per paid ticket.

---

## Build phases

1. **Foundation:** Expo app, theme tokens, glass dock navigation, Supabase project, auth (email + Apple/Google), onboarding (type, city, interests, follow suggestions), profiles (view and edit). *Done when:* you can sign up and edit your profile on a phone.
2. **Posting and feed:** camera (single), upload, basic edit (trim, filter, text), the posts table, the feed with rounded cards, post view, likes and reactions, comments, saves and follows.
3. **Globe:** Mapbox globe, people pins at city level, the person card, Afters pins, the bottom sheet, zoom and gestures, privacy settings.
4. **Chats:** DMs (non-E2EE first, encrypted at rest), groups with topics, channels, realtime, unread counts, stories. Then the **E2EE upgrade** for DMs as its own milestone.
5. **Connects and matching:** connect requests with a note, the activity screen, people-on-your-path suggestions, travel mode, the share-globe card.
6. **Afters:** create, RSVP, reminders, globe integration.
7. **Trust and safety:** a verification provider, badges, under-18 rules enforced in RLS and Edge Functions, reporting and blocking, a moderation page.
8. **Polish and launch:** dual camera mode, sounds, push notifications, an app icon (white dot on black), App Store / Play Store builds via EAS.
9. **Later:** Imp+, the brand dashboard, ticketing.

## What the owner needs to provide (ask when needed)

- A Supabase project (URL and anon key), a Mapbox access token, and a verification provider account.
- An Apple Developer account (paid yearly) and a Google Play developer account (one-off fee) for store releases.
- The final app name, if it changes from "Imp".
