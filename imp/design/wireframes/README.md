# Wireframes

Still skeletons of the layout, drawn from the owner's sketches. Grey boxes only: no real colours, copy or images.

| File | What it shows |
| --- | --- |
| `skeleton-v1.png` … `skeleton-v4.png` | Earlier rounds (kept for history) |
| `skeleton-v5.png` | **Current main layout:** full-screen FYP, its swipe-up comments, the Forum page (its own dock button), and the Profile with a Pinterest-style board |
| `forum-flow.png` | The Forum up close: A scroll timeline (For you, Following), B a group's board of thread titles, C the thread page that both open |
| `group-board-chat.png` | First go at groups (Board, Chat with topics, Afters). Replaced by `group-simple.png` |
| `group-simple.png` | **Current group page:** Board and Chat only, with a simpler header and rows |

## Decisions so far

- **The Forum is its own page** from the dock and is mostly text. The FYP stays full-screen photos and videos.
- **There's one kind of forum post** and it shows up in two places:
  - in a scroll timeline (Twitter-style);
  - on a group's board (forum or Reddit-style), where posts are listed by title.
- **Tapping a post or a thread opens the same thread page.** Replies only nest one level.
- **On the FYP, the poster's profile sits on the side** at the top of the action column. Tap it to visit their profile, or tap + to connect.
- **Hype instead of likes.** It's an up arrow with a count, and you can hype posts, forum posts and comments.
- **FYP comments come from a button in the bottom corner.** Swipe up on it to pull up a sheet over the post, which keeps playing behind it.
  - Comments show most-hyped first, and you can switch to New.
  - Replies nest one level, and you pull the sheet down to close it.
  - These are separate from forum threads.
- **A group has two tabs, Board and Chat, on a toggle under a one-line header** (back, icon, name, member count).
  - Opening a group from the Forum lands on the Board; opening it from Chats lands on the Chat.
- **Board rows are just a title and one grey line of text** (`@name · 12 replies · 2h`), with no avatars, pills or icons.
  - Pinned posts fold into one line.
  - A "next After" card with RSVP sits on top instead of an Afters tab; tap it to see all of them.
- **Each group has one chat with no topics,** since topics did the same job as board threads.
  - Share a thread into the chat as a card, or turn a chat message into a thread.
