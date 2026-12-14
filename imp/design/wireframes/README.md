# Wireframes

Still skeletons of the layout, drawn from the owner's sketches. Grey boxes only: no real colours, copy or images.

| File | What it shows |
| --- | --- |
| `skeleton-v1.png` … `skeleton-v4.png` | Earlier rounds (kept for history) |
| `skeleton-v5.png` | **Current main layout:** full-screen FYP, its swipe-up comments, the Forum page (its own dock button), and the Profile with a Pinterest-style board |
| `forum-flow.png` | The Forum up close: A scroll timeline (For you, Following), B a group's board of thread titles, C the thread page that both open |
| `group-board-chat.png` | A group has both a **Board** (forum threads) and a **Chat** (live, split into topics), plus Afters |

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
- **Each group has a Board, a Chat and Afters tabs:**
  - Opening a group from the Forum lands on the Board; opening it from Chats lands on the Chat.
  - You can share a board thread into the chat as a card, or turn a chat message into a thread.
  - This builds on the spec's "groups with topics": the topics now live in the Chat tab.
