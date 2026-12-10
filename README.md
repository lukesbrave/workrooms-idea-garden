# Idea garden (Workrooms plugin)

Luke's video ideas on a free canvas inside Digital Home Workrooms (Buzz). Asks for no host access.

- Cards: the Canvas of the private channel "Idea garden board data", kept current by the Idea garden sync plugin on Brave-HQ.
- Layout (positions, groups, Parked/Let go, combined ideas, started chats): the Canvas of the private channel "Idea garden
  board layout", written by the board, so devices match. Content OS cards are never changed by the board.
- Text, post-its, stickers and colours are the board's own, kept in the layout (version 3; earlier plugins refuse it).
- Add puts the idea straight on the board (in view, selected), saved in the shared layout. No chat, no message.
- Explore this idea starts a Solo chat with the agent in the layout's `settings.explore.agent` (hex pubkey; Simon until one is set), with the idea in the chat's Canvas.
- Suggestions (top bar, with a count of those waiting): Learn's suggestion cards from the Canvas of the private channel
  "Idea garden suggestions" (JSON, `{"v":1,"read","suggestions":[{id,title,lane,type,why,verified,evidence}]}`), grouped
  by lane. Add to board drops one on the board like Add, with its evidence in the idea's words; Dismiss hides it. Choices
  are kept in the layout's `settings` as `learn:<id>` (`d`: added / dismissed / null after Undo). If that Canvas is
  missing or unreadable the board works as before, without the button.

- Look: BraveBrand colours by kind (yellow opinion, baby blue proof & demo, pink how-to, navy unsorted, green for ideas Learn
  suggested), in Geist, the Digital Home's font. Workrooms only allows its own font files, so Geist is loaded from bytes
  embedded in plugin.js (SIL OFL). "Sort by type" in Tidy gives one row per kind.

## Workshop page (station board)

One column per station (Idea garden → Learn), each in its own colour, one card per piece: title, kind (idea, long video,
clip or post, thumbnails, Learn suggestion), who has it (avatar), status and how long it has been there. Cards waiting on
Luke have a baby-blue outline and the column shows a count. Click opens the idea's chat, the garden or the card's link.
Reads the board's three Canvases every 30 s and never writes. Replaced the orbit on 2026-12-09 (Luke).

### Handoffs by dragging

Drag a card one station forward and, after a 10-second Undo, the board opens a desk chat and briefs the agent:
Shoot → Edit (Otto: the recording is in Cutline, edit plan first), Edit → Clips (Otto), Edit → Package (Package desk;
only edits marked Locked with the lock on the card; clips never go to Package). Package → Publish comes with the
backend's unlisted YouTube upload. Live cards (YouTube, Social studio) don't drag; backward drags only explain why.
The move and locks are saved in the shared layout Canvas (`moves`, `locks`), so every device sees the card at its
new station with a link to its chat.
