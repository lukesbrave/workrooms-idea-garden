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

## Workshop page

A second sidebar page, "Workshop": the eight stations of the content workshop on a ring, every piece of content a dot
around the station it's at. Read only: it reads the board data, layout and suggestions Canvases and never writes.
- Ideas on the board sit at Idea garden; an idea with its own Explore chat sits at Script desk.
- Content OS cards (the board data's `pipeline` list, written by the sync plugin or `board-data.py`) go by status:
  idea/waiting_for_luke → Script desk, ready_to_shoot/in_progress → Shoot, ready_to_edit/for_review/revision → Edit,
  child cards → Clips, ready_to_post/angles → Package, scheduled → Publish, published (45 days) → Learn.
- Learn's suggestions not yet added or dismissed sit at Learn.
- A station turns baby blue when something there needs Luke (waiting_for_luke, for_review, Learn suggestions).
- Hover a dot for its title; click it for a card with Open (its chat, the Idea garden, or the card's link).

Tests: `node --test tests/*.mjs` (pure helpers; reads the live suggestions file on Brave-HQ).

Install or update: Workrooms -> Settings -> Plugins -> Manage plugins.


Scripts open in the separate Script viewer plugin (lukesbrave/workrooms-script-viewer).
