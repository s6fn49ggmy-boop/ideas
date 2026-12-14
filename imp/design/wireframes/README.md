# Wireframes

Still skeletons of the layout, drawn from the owner's sketches. Grey boxes only: no real colours, copy or images.

| File | What it shows |
| --- | --- |
| `skeleton-v1.png` … `skeleton-v4.png` | Earlier rounds (kept for history) |
| `skeleton-v5.png` | **Current main layout:** full-screen FYP, its swipe-up comments, the Forum page (its own dock button), and the Profile with a Pinterest-style board |
| `inbox.png` | **Inbox like a texting app:** the chat list, a 1-to-1 chat, and a group chat with its own Board tab |
| `app-map.png` | **App map:** every screen grouped by Home, Inbox, Post, Events and You, with how you get to each one |
| `plus-button.png` | **The + button changes with the page:** on the FYP it opens the camera (tap for photo, hold for video); on Read it opens a new thread |
| `camera-button.png` | **Camera button:** a see-through glass button with a soft gradient that fills with white from the bottom while you record |
| `threads.png` | **Threads with media, like Twitter:** the feed with text, video and photo-grid posts, an open thread with media replies, and the composer with attachments |
| `names.png` | **Names, YouTube style:** free display name, unique @username in a grey line under it; posts show the name, comments show the @username; Edit profile |
| `intersect.png` | **Connecting across niches, through sharing:** the FYP mixes in posts from other worlds, Explore has an Other worlds board, profiles stay simple with a quiet overlap line, and Connect is one tap |
| `app-look.png` | **What the app looks like:** Connects, FYP, Read, Inbox, Events and You in full detail, with real icons on the glass islands and the + flush in the bar |
| `dock-options.png` | **Dock with Read and Profile:** A = five tabs in a glass island with the + floating beside it (recommended); B = six in one bar |
| `slow-mode.png` | **Slow mode for big group chats:** the cooldown ring on send, the admin Chat speed settings, and what happens when someone sends too fast |
| `skeleton-v6.png` | **From sketch 4:** Home is one full-screen FYP, the Event map has the globe low with photo pins rising off it, and the Inbox holds DMs plus Activity. Dock: Home · Inbox · + · Events |
| `tags-location-globe.png` | **Tagging, places and the globe:** tag people on a photo, a Snap-style place sticker, the Apple-style night globe with live dots, and who can see your location |
| `captions.png` | **Captions:** name + tick only, 1 line then "… more", #tags in the caption, limits, and the "Got more to say? Open Read" card |
| `home-sound.png` | **Current Home:** adds the ♪ sound line under the caption and under the name on feed cards |
| `home-more.png` | Home: as below, but share is now a ⋯ button that opens a sheet (D) |
| `home-spark.png` | Home: the like is a **spark** (four-point star), tap to spark, hold to repost |
| `home-hype-hold.png` | Home: smaller icons, hold to repost (old up-arrow icon) |
| `like-icons.png` | Icon options looked at for the like button |
| `home-islands.png` | Home: same as below, but the tabs and the side buttons are floating glass islands |
| `home-scroll-fyp.png` | Home: the Connects tab is an Instagram-style scroll feed, and tapping a post opens the full-screen TikTok-style view (the same one the FYP tab uses) |
| `forum-flow.png` | The Forum up close: A scroll timeline (For you, Following), B a group's board of thread titles, C the thread page that both open |
| `group-board-chat.png` | First go at groups (Board, Chat with topics, Afters). Replaced by `group-simple.png` |
| `group-simple.png` | **Current group page:** Board and Chat only, with a simpler header and rows |

## Decisions so far

- **Ember is niche: six worlds.** It's for people building something who want to connect and do business: Internet money (creators, e-com, side hustles), Tech, Finance, Music & art, Extreme sports, Athletes. New users pick 1 to 3 worlds and write one line on what they do. Posts and profiles carry a world tag, and Explore and Threads can filter by world. Profiles have a quiet "Open to collabs · brand deals" line. You still see people from other worlds on purpose. Clickable prototype source: `imp/design/prototype/Main.dc.html`.
- **Threads can have photos and videos, like Twitter.** A thread can be just text, or carry up to 4 photos or videos (videos up to 2 minutes), shown as one big media card or a 2×2 grid. Videos play muted as you scroll; tap for sound. Replies can have media too. The composer has photo, video, poll and link buttons, plus tags, up to 5,000 characters. Threads lists show the name then @username in grey.

- **Names work like YouTube.** The display name can be anything (up to 50 characters, not unique). The @username is unique (lowercase letters, numbers, dots and underscores, 3 to 24 characters). On a profile it reads like a YouTube channel: name big, then "@username · connects · posts" in one grey line. Posts show just the name and tick. Comments show the @username, like YouTube comments. Edit profile checks usernames live and suggests free ones.

- **Ember connects people across niches through what they share.** Ember is a sharing app, not a jobs board, so there are no "Good at" or "Looking for" fields and no "why are you connecting" form. The FYP mixes in posts from other worlds, with a small "from sport" style tag. Explore has an **Other worlds** board. Profiles keep one line about the person and show overlap quietly (mutual connects, the same After). Connect is one tap, and a note is optional.

- **Read is renamed Threads** (its tab, its page title, and the Threads tab on your profile).
- **The + sits flush inside the bottom bar, TikTok-style:** Home · Threads · + · Inbox · Events · You, in one glass bar. The + is a white rounded button and still changes with the page (camera on Home, new thread on Threads).

- **The camera button is see-through glass** with a soft gradient and a light edge. Hold to record and it fills with white from the bottom up; full means the 60-second max and it stops by itself. A tap takes a photo with a quick flash fill and a soft haptic. While recording, the gallery and flip buttons hide and a glass timer shows at the top.

- **The + button does what the page needs.** There are no Photo / Video / Text modes. On the FYP, + opens the camera: tap for a photo, hold for a video, gallery bottom left. On Read, + opens a new thread with a title, long text, photos, links and tags (up to 5,000 characters). Posting to Read is no longer an option in "Post to".

- **Chat | Board is a floating glass island** (Apple-style frosted glass with a light edge), and messages scroll behind it. The message box is a glass island too. Slow mode is shown under the group name, not as a banner.

- **Big group chats have slow mode.** Admins pick a speed (Off, 5s, 15s, 30s, 1m, 5m). After you send, the send button greys out with a small "18s" timer beside it (no ring). Auto slow mode turns on when the chat gets busy, and groups over 500 people start with it on. Admins and mods skip it.
- **Spam controls:** repeat messages are blocked, new members are read-only for 10 minutes, only members of 7+ days can post links, and flooding (5 messages in 10s) can mean a 5-minute mute. Sending too fast gives a soft warning and keeps your text in the box. A "Catch up" pill jumps to the latest messages, and busy chats nudge people to start a Board thread.

- **The Inbox works like a texting app.** It's one list of people, group chats and Afters.
  - At the top: an online-now row, then folders (All · People · Groups · Afters). Chats can be pinned, and each shows typing, unread counts (purple) and read ticks.
  - **In a chat:** hold a message to react, swipe it to reply. You can send photos, videos and voice notes. Read receipts (which can be turned off) and typing dots show.
  - **Group chats** have Chat and Board tabs. Board threads can be shared into the chat as cards.
  - **Activity** (sparks, comments, connects, reminders) moves to the bell on Home.
- **Read stays out of the Inbox.** Read is public and you scroll it to discover things; the Inbox is your private conversations. A group's own threads live on that group's Board, inside the Inbox.

- **Tagging people on a photo:** tap anywhere on the photo and pick a connect, and their name sticks there. The tagged person gets told and can remove the tag. On the post, a "2 tagged" pill shows, and tapping the photo shows the names.
- **Location tag (Snap-style):** a clean, draggable sticker on the photo, with the place name in spaced capitals and the city under it. Tapping it opens the place page and shows it on the globe. Under-18s can only tag a city, never an exact spot.
- **Globe looks like Apple Maps:** a satellite globe with night lights and an atmosphere glow. Zooming in flattens it into the night map.
  - You're a blue dot with a heading cone.
  - Connects appear as avatars ("mara · live", "dee · 3m"), and Afters as white pins.
  - A People / Afters toggle sits top-left; globe/map and recentre buttons sit top-right.
- **Live location is opt-in and never public:**
  - Three choices: Ghost, City only (the default) and Live with…
  - Live sharing is only with connects you pick, and always for a set time: 1 hour, Until I'm home, or Until I stop.
  - Under-18s can only share live with other under-18 connects.
  - A glass pill shows while you're sharing, and you can stop it in one tap.

- **The Forum page is now called Read.** Older pictures still say "Forum"; read it as Read. Profile tabs become Posts · Read · Saved.
- **Captions on posts:**
  - Only the name and the verified tick show, with no profile pic, since that's already in the side pill.
  - The caption shows one line, then "… more"; tapping it opens the whole caption over a darker post.
  - Captions can be **300 characters at most**, with **up to 5 #tags** typed inline like Instagram and TikTok. Each tag is tappable.
  - While writing, counters show "3 / 5 tags · 212 / 300", and suggested tags appear underneath.
  - Close to the limit, a "Got more to say? Open Read" card appears. The long version goes on Read and is linked from the post.

- **The Forum is its own page** from the dock and is mostly text. The FYP stays full-screen photos and videos.
- **There's one kind of forum post** and it shows up in two places:
  - in a scroll timeline (Twitter-style);
  - on a group's board (forum or Reddit-style), where posts are listed by title.
- **Tapping a post or a thread opens the same thread page.** Replies only nest one level.
- **Home has two ways to browse:**
  - Connects scrolls like Instagram: rounded 4:5 posts with the actions under each one.
  - FYP is full screen like TikTok.
  - Tapping a post in Connects opens it full screen, with a back arrow.
- **The top bar is kept TikTok-simple:** your avatar on the left, the Connects · FYP · Explore text tabs, and a search icon (no search bar).
- **Floating glass islands:** the tabs sit in their own frosted pill (avatar and search are small glass circles either side). On the full-screen view, the side buttons are one tall glass pill too. With the dock that makes three islands, and the post shows through all of them.
- **The full-screen side column has four things:** the poster's profile with +, spark, save and ⋯ (more). There's one line of caption and a thin progress bar.
- **On the FYP, the poster's profile sits on the side** at the top of the action column. Tap it to visit their profile, or tap + to connect.
- **Music is a ♪ line, not a button.** It sits under the caption on full screen ("♪ song · artist", scrolling if it's long) and under the name on Connects cards. Tap it to open the sound's page, with every post using it and a "Use this sound" button. Muting is a tap on the video, so there's no extra icon.
- **Share is a ⋯ (more) button.** It opens a sheet with three groups:
  1. Send to a friend: a row of your connects (DM).
  2. Share it out: Share to… and Copy link.
  3. Safety: Not interested and Report.
- **The like is called a spark** ("you sparked my post", "1.2k sparks"), shown as a four-point star that fills in white when you've sparked it. It replaces "hype" everywhere: posts, Forum posts and comments.
- **Hold spark to repost.** Tap = spark; hold about half a second and a ring fills round the button, the phone buzzes, and it reposts to your page (and sparks it). A small toast says "Reposted to your page · Undo".
- **FYP comments come from a button in the bottom corner.** Swipe up on it to pull up a sheet over the post, which keeps playing behind it.
  - Comments show most-sparked first, and you can switch to New.
  - Replies nest one level, and you pull the sheet down to close it.
  - These are separate from forum threads.
- **A group has two tabs, Board and Chat, on a toggle under a one-line header** (back, icon, name, member count).
  - Opening a group from the Forum lands on the Board; opening it from Chats lands on the Chat.
- **Board rows are just a title and one grey line of text** (`@name · 12 replies · 2h`), with no avatars, pills or icons.
  - Pinned posts fold into one line.
  - A "next After" card with RSVP sits on top instead of an Afters tab; tap it to see all of them.
- **Each group has one chat with no topics,** since topics did the same job as board threads.
  - Share a thread into the chat as a card, or turn a chat message into a thread.
