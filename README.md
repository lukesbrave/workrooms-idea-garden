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

## Script viewer

Any HTML file attached to a message (Script desk sends `script.html` with `files`) shows as a script card: title, beats,
words and rough length, with **Open beside chat** (a tab next to the conversation, with A−/A+ text size), **Read here**
(inside the message) and **Download**. It works on any device with this plugin, because the file comes from Workrooms'
own media store, not from Brave-HQ's disk.

The HTML is cleaned before it's drawn: an allowlist of text tags and attributes, no scripts, frames, images, forms or
event handlers, no outside URLs (CSS `url()` and `@import` are removed). It's drawn in its own shadow root, so its styles
stay inside it; page selectors (`html`, `body`, `:root`) are pointed at the viewer's boxes, and width media queries
become container queries so the script's narrow layout kicks in inside a side tab. In-page links (`#beat-3`) scroll
within the viewer. The last 12 scripts opened are kept on the device, so a reopened tab still shows its script.

Tests: `node --test tests/*.mjs` (`tests/script-viewer.test.mjs`).
