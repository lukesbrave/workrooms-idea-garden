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

Tests: `node --test tests/` (pure helpers; reads the live suggestions file on Brave-HQ).

Install or update: Workrooms -> Settings -> Plugins -> Manage plugins.
