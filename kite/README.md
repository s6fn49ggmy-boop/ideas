# Kite

An open-source social app front end. It runs in any browser and can be added to your iPhone Home Screen, where it opens full screen like a normal app and works offline.

It's one HTML file with no build tools or frameworks. Your account and posts are saved in the browser on your device. The other accounts are friendly demo bots that like, reply, follow back and answer DMs, so the app feels alive before there is a real server.

## What it does

**Accounts**
- Sign up with a name, handle and bio. You can keep several accounts on one device and switch between them.
- Edit your profile: photo, banner, name, bio, location and website

**Feed**
- **For you** (ranked by likes, reposts, replies and how new a post is) and **Following** (newest first, reposts included)
- Write posts up to 280 characters with a photo. #hashtags, @mentions and links become clickable.
- Like, repost, quote, reply, bookmark, share or copy a link, and delete your own posts
- Infinite scroll

**Conversations**
- Open a post to see the full thread: the posts above it, the post itself, and the replies below
- See who liked a post

**Stories**
- A stories row at the top of Home. Post a text story on a gradient, or a photo story.
- Full-screen viewer with progress bars. Tap left or right to move between stories, hold to pause, and react with an emoji (the reaction is sent as a DM).
- Stories disappear after 24 hours

**Explore**
- Search for people and posts, with Top, People and Media tabs
- Trending hashtags, a page for each hashtag, and who to follow

**Notifications**
- Likes, reposts, replies and follows. Similar ones are grouped ("Priya and 2 others liked your post"), and unread counts show as badges.

**Messages**
- Private one-to-one chats with photos, a typing indicator, read state and day separators
- Press Enter to send and Shift+Enter for a new line

**Profiles**
- Posts, Replies, Media and Likes tabs, follower and following lists, a "Follows you" label, and Follow/Unfollow and Message buttons

**Settings**
- Light, dark or system theme, and 7 accent colours
- Export a backup, import it again, reset the demo, or log out

**Layout**
- Phone: bottom tab bar and a floating post button
- Tablet: an icon sidebar
- Desktop: full sidebar, feed, and a trends / who-to-follow column
- Keyboard: `n` starts a new post, Cmd/Ctrl+Enter posts, Esc closes windows, and the arrow keys move through stories

## Connecting a real backend

All reading and writing goes through the `api` object near the top of the script in `src/app.html` (`createPost`, `toggleLike`, `toggleFollow`, `sendMessage`, and so on). The views never change the data directly. To connect a server, replace those method bodies with `fetch()` calls, and delete `maybeBotReact` and the bot replies in `sendMessage`.

## Put it on your iPhone

1. Host the `kite/` folder anywhere with HTTPS. GitHub Pages works: repo **Settings → Pages**.
2. Open it in **Safari**.
3. Tap **Share → Add to Home Screen**.

## Editing

The app is all in `src/app.html`. Run `python3 build.py` to rebuild `index.html`. Change `VERSION` in `sw.js` when you ship changes so the offline cache updates.

## Licence

MIT
