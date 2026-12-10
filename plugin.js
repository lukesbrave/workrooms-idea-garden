// Idea garden: Luke's video ideas on a free canvas inside Workrooms.
// Cards come from the Canvas (JSON) of one private channel, written by Simon from the Content OS.
// Where cards sit, groups, Parked/Let go, combined ideas and started chats live in the Canvas of a second private channel,
// which the board itself writes, so every device shows the same board. A copy is kept on the device. Only the view (pan
// and zoom) is this device's own. Nothing here changes a Content OS card.
// "Add" puts the idea straight on the board: it lives in the shared layout ("pending" entries, kept for older plugins),
// so it shows at once on every device. No chat and no message.
// "Explore this idea" starts a Solo chat with the agent named in the layout's settings (Simon until one is): the idea goes
// in its Canvas, and a first message wakes the agent.
// Text, post-its and stickers are the board's own; they are never ideas or Content OS cards.
// "Suggestions" opens Learn's suggestion cards (station 8): JSON in the Canvas of a third channel, written each Monday.
// Add to board drops one on the board as an idea, the same way Add does; Dismiss hides it. Either choice is kept in the
// layout's settings ("learn:<id>"), so every device agrees and Learn can read what Luke chose.

export const inject = ["react", "pages", "relay", "navigation"];

const BOARD = "15621d03-a4b1-4409-8ced-b8abc1e125d3";
const LAYOUT = "73e784e1-45f9-4a52-ba64-0f1395914ca1";
const SUGGEST = "e9974f46-e6a3-451a-a830-855e53b33845";
const LANES = [["data", "From your data"], ["remake", "Remake a winner"], ["outside", "From outside"]];
const POLL_MS = 20000;
const AGENT = "3b6b757e0baac9dfd36139e318c060869a121444d4852fce55faa17bcb1940ec";
const OTTO = "81c09ef87e22b91a293e65e164871389d48fef845148e0ce905ef4cfc4e3d5ef";
const PACKAGE_DESK = "6b99012791eefb0287acf73e04ddcf66ab387bbe725c70624ee51e0f68dc00d4";
const W = 210;
const GRID = 13, COLW = 234, GAP = 20;
const KEY = "bravebrand.idea-garden.layout.1"; // version 1: this device only
const KEY2 = "bravebrand.idea-garden.layout.2";
// BraveBrand card colours by kind: yellow, baby blue, pink, navy; green for ideas Learn suggested.
const COL = { opinion: "#F4E55E", "proof / demo": "#BDDDF0", "utility how-to": "#F7B8DA", unsorted: "#16314C" };
const LEARN_COL = "#9FD8B4";
const KIND_NAME = { opinion: "Opinion", "proof / demo": "Proof & demo", "utility how-to": "How-to", unsorted: "Unsorted" };
const fromLearn = (c) => /From Learn \(station 8\)/.test(c.words || "");
const daysOld = (c) => { const t = Date.parse(c.created || ""); return isNaN(t) ? null : Math.max(0, Math.floor((Date.now() - t) / 864e5)); };
const KINDS = Object.keys(COL);
const PAINT = { yellow: "#ffd84d", orange: "#ffae6b", red: "#f58078", pink: "#f5a6cb", purple: "#b59cf0", blue: "#83bdf5", green: "#86d49a", grey: "#b4bdc9" };
const STICKERS = ["👍", "👎", "❤️", "⭐", "🔥", "💡", "🚩", "🏆", "👑", "⏰", "❓", "✅"];
const svg = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TOOLS = {
  select: ["Select", svg('<path d="M5 3l14 8-6 2-3 6z"/>')],
  hand: ["Move around", svg('<path d="M12 3v18M3 12h18M12 3l-3 3m3-3l3 3M12 21l-3-3m3 3l3-3M3 12l3-3m-3 3l3 3M21 12l-3-3m3 3l-3 3"/>')],
  text: ["Text", svg('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>')],
  sticky: ["Post-it", svg('<path d="M4 4h16v10l-6 6H4zM20 14h-6v6"/>')],
  sticker: ["Sticker", svg('<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500a4.500 4.500 0 0 0 7 0M9 9.500h.01M15 9.500h.01"/>')],
};

const CSS = `
.ig{position:relative;width:100%;height:100%;min-height:70vh;overflow:hidden;color:var(--text-standard);background:var(--surface-base);font-size:14px;line-height:1.45;font-family:"BB Geist","Inter Variable",system-ui,sans-serif}
.ig *{box-sizing:border-box}
.ig-stage{position:absolute;inset:0;touch-action:none;cursor:grab;background-image:radial-gradient(color-mix(in srgb,currentColor 18%,transparent) 1px,transparent 1px);background-size:26px 26px}
.ig-stage.pan{cursor:grabbing}.ig-world{position:absolute;left:0;top:0;transform-origin:0 0}
.ig-card{position:absolute;width:${W}px;min-height:124px;display:flex;flex-direction:column;background:var(--k,#BDDDF0);color:#16314C;border:0;border-radius:18px;padding:16px 16px 13px;cursor:grab;user-select:none;touch-action:none;box-shadow:0 1px 2px rgb(22 49 76/.10),0 6px 16px -4px rgb(22 49 76/.22);transition:box-shadow .15s}.ig-card:hover{box-shadow:0 2px 4px rgb(22 49 76/.12),0 12px 26px -6px rgb(22 49 76/.28)}.ig-card.dark{color:#fff}
.ig-card.drag{z-index:50;cursor:grabbing}.ig-card.over,.ig-bin.over{outline:3px solid #ffd84d}.ig-card.over::after{content:"Drop to group";position:absolute;left:50%;top:-12px;transform:translateX(-50%);background:#ffd84d;color:#222;font:600 11px/1 system-ui;padding:4px 8px;border-radius:999px;white-space:nowrap;pointer-events:none}.ig-card.sel{outline:2px solid currentColor}
.ig-card b{display:block;line-height:1.3;font-size:15.5px;font-weight:500;letter-spacing:-.005em;flex:1}.ig-card .ig-cf{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;font-size:12px}.ig-card .ig-cf>span:first-child{opacity:.75}.ig-card .ig-go{width:28px;height:28px;flex:none;border-radius:50%;background:#16314C;color:#fff;display:grid;place-content:center;font-size:13px;opacity:1}.ig-card.dark .ig-go{background:#fff;color:#16314C}.ig-card .ig-tag{align-self:flex-start;background:#16314C;color:#fff}.ig-card .ig-tag.plain{background:rgb(22 49 76/.12);color:inherit}.ig-card.dark .ig-tag{background:#F4E55E;color:#16314C}.ig-card.dark .ig-tag.plain{background:rgb(255 255 255/.16);color:#fff}
.ig-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.ig-tag{display:inline-block;margin-top:7px;background:#ffd84d;color:#14233f;border-radius:6px;padding:1px 7px;font-size:12px;font-weight:600}
.ig-group{position:absolute;border-radius:20px;background:color-mix(in srgb,currentColor 5%,transparent);border:1.5px solid color-mix(in srgb,currentColor 22%,transparent);cursor:grab;touch-action:none}
.ig-group input{position:absolute;top:8px;left:14px;width:calc(100% - 28px);font:inherit;font-weight:600;border:0;background:none;color:inherit;outline:none}
.ig button{font:inherit;color:inherit;cursor:pointer;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:var(--surface-panel);border-radius:9px;padding:6px 12px}
.ig button:disabled{opacity:.55;cursor:default}
.ig button.main{background:var(--surface-inverse);color:var(--text-inverse);font-weight:600}
.ig-bar .ig-err{margin:0}
.ig-bar{position:absolute;left:14px;bottom:14px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;right:240px;color:var(--text-subtle);font-size:12.5px;pointer-events:none}.ig-bar button{pointer-events:auto;color:var(--text-standard)}
.ig-tray{position:absolute;right:14px;bottom:14px;width:210px}
.ig-bin{background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:12px;padding:9px 12px;margin-top:8px}
.ig-bin summary{cursor:pointer;font-weight:600}.ig-bin div{font-size:12.5px;display:flex;justify-content:space-between;gap:8px;margin-top:6px;align-items:center}.ig-bin div button{padding:1px 7px}
.ig-panel{position:absolute;right:0;top:0;bottom:0;width:min(400px,100%);background:var(--surface-panel);border-left:1px solid color-mix(in srgb,currentColor 14%,transparent);z-index:60;display:none;flex-direction:column}
.ig-panel.open{display:flex}.ig-panel header{padding:16px 18px;display:flex;gap:10px;align-items:start}.ig-panel h2{margin:0;flex:1;font-size:18px}
.ig-body{flex:1;overflow:auto;padding:0 18px 16px}.ig-words{white-space:pre-wrap;background:var(--surface-inset);border-radius:10px;padding:12px 14px;margin:6px 0 14px}
.ig-lab{color:var(--text-subtle);font-size:12.5px;font-weight:600}.ig-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.ig-foot{padding:12px 18px}.ig-err{color:var(--text-danger);margin:8px 0 0}
.ig-tag.plain{background:var(--surface-inset);color:inherit;margin-right:6px}
.ig-top{position:absolute;left:14px;top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 28px);pointer-events:none}.ig-top .ig-err{margin:0}
.ig-add{display:flex;gap:6px;pointer-events:auto}.ig-add input{width:min(300px,55vw);font:inherit;color:inherit;background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:9px;padding:6px 12px}
.ig{container-type:inline-size}.ig-stage,.ig-stage *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none}.ig-stage input{-webkit-user-select:text;user-select:text}.ig-card:focus:not(:focus-visible),.ig-bit:focus:not(:focus-visible){outline:none}.ig-stage{outline:none}.ig-stage.t-select{cursor:default}.ig-stage.t-text,.ig-stage.t-sticky,.ig-stage.t-sticker{cursor:crosshair}.ig-stage.t-hand .ig-card,.ig-stage.t-hand .ig-group,.ig-stage.t-hand .ig-bit{pointer-events:none}
.ig-card.pick,.ig-bit.pick{outline:2px solid #4b9bff}.ig-card.paint{background:var(--c);color:#16314C}.ig-card.paint .ig-go{background:#16314C;color:#fff}
.ig-group.paint{background:color-mix(in srgb,var(--c) 16%,transparent);border-color:var(--c)}.ig-group>button{position:absolute;top:10px;right:12px;width:18px;height:18px;padding:0;border-radius:50%;background:var(--c,transparent)}.ig-group input{width:calc(100% - 52px)}
.ig-bit{position:absolute;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;white-space:pre-wrap;overflow-wrap:anywhere}.ig-bit.drag{z-index:51;cursor:grabbing}
.ig-bit.sticky{width:182px;min-height:104px;padding:13px 14px;background:var(--c,#ffd84d);color:#14233f;border-radius:4px;box-shadow:0 3px 9px rgb(0 0 0/.22)}
.ig-bit.text{width:max-content;min-width:24px;max-width:460px;padding:3px 6px;font-size:22px;font-weight:600;line-height:1.3;border-radius:6px;color:var(--c,inherit)}
.ig-bit.sticker{font-size:38px;line-height:1;width:48px;height:48px;display:grid;place-content:center;white-space:nowrap}
.ig-bit[contenteditable]{cursor:text;user-select:text;-webkit-user-select:text;outline:2px solid #4b9bff}.ig-bit[contenteditable]:empty::before{content:attr(data-hint);opacity:.5}
.ig-marq{position:absolute;border:1.5px solid #4b9bff;background:rgb(75 155 255/.12);pointer-events:none;z-index:55}
.ig-dock{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;z-index:56}
.ig-tools,.ig-strip{display:flex;gap:3px;align-items:center;padding:5px;background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:14px;pointer-events:auto;box-shadow:0 4px 16px rgb(0 0 0/.16);max-width:calc(100cqw - 28px);flex-wrap:wrap;justify-content:center}
.ig-strip{padding:6px 10px;gap:8px;font-size:12.5px}.ig .ig-strip button:not(.ig-sw){padding:2px 9px}.ig .ig-tools button{border:0;background:none;padding:7px 9px;display:grid;place-content:center;border-radius:10px}.ig .ig-tools button.on{background:var(--surface-inverse);color:var(--text-inverse)}.ig-tools i{width:1px;height:20px;background:currentColor;opacity:.2;margin:0 3px}
.ig .ig-sw{width:20px;height:20px;padding:0;border-radius:50%;background:var(--c,transparent)}.ig .ig-sw.on{outline:2px solid currentColor;outline-offset:1px}
.ig-menu{position:absolute;z-index:70;min-width:180px;max-width:250px;padding:6px;background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:12px;box-shadow:0 8px 26px rgb(0 0 0/.25)}.ig .ig-menu>button{display:block;width:100%;text-align:left;border:0;background:none}.ig .ig-menu>button:hover,.ig .ig-menu>button:focus-visible,.ig .ig-stk button:hover{background:var(--surface-inset)}.ig-sws{display:flex;gap:6px;padding:6px 8px;flex-wrap:wrap}.ig-stk{display:grid;grid-template-columns:repeat(6,1fr)}.ig .ig-stk button{border:0;background:none;font-size:22px;padding:4px}
.ig-open .ig-dock{left:calc(50% - min(200px,50%))}
@container (max-width:1060px){.ig-dock{bottom:62px}}
.ig-sugbtn{pointer-events:auto;display:inline-flex;gap:6px;align-items:center}.ig-badge{background:#ffd84d;color:#14233f;border-radius:999px;padding:0 7px;font-size:12px;font-weight:700}
.ig-scard{background:var(--surface-inset);border-radius:10px;padding:10px 12px;margin:6px 0 10px}.ig-scard small{display:block;margin-top:6px;font-size:12.5px;color:var(--text-subtle);white-space:pre-wrap}
.ig-lane{margin-top:12px}.ig-intro{background:var(--surface-inset);border-radius:12px;padding:12px 14px;margin:0 0 6px}.ig-intro p{margin:0 0 6px}.ig-intro small{color:var(--text-subtle);font-size:12px}
.ig-pill{display:inline-block;margin:7px 6px 0 0;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:600;line-height:1.5}.ig-pill.essay{background:#b59cf0;color:#1d1236}.ig-pill.demo{background:#83bdf5;color:#0b2440}.ig-pill.sub{background:none;color:inherit;font-weight:500;border:1px solid color-mix(in srgb,currentColor 30%,transparent)}.ig-dir{display:block;margin-top:8px;font-size:12.5px}.ig-dir b{display:inline}.ig-tag.warn{background:#f58078;color:#2a0d0a;margin-right:6px}
.ig-note{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:10px;padding:24px}
`;

const quote = (w) => (w || "Only the title so far.").split("\n").map((l) => `> ${l}`).join("\n");
export const canvasFor = (c, more = []) =>
  [
    `# Exploring: ${c.title}`,
    "",
    "One video idea from Luke's Idea garden, opened from the board. Read /Users/Shared/BraveBrand/Agents/Simon/content-workshop/AGENTS.md first.",
    "",
    `Content OS card: ${c.id} (kind: ${c.kind}).`,
    "",
    "## The idea, as filed on its card",
    "",
    quote(c.words),
    ...more.flatMap((m) => ["", `## Combined in: ${m.title} (card ${m.id})`, "", quote(m.words)]),
    "",
    "## Rules for the agent here",
    "- The idea is Luke's: he put it on the board and chose it. Never question whose idea or wording it is, and don't open with where the card was filed from or what you haven't checked.",
    "- Interview Luke as a conversation: one question at a time, following what he says. Start with what made him put this down.",
    "- After the first interview round, offer Gemini Deep Research once and run it only when he says yes: follow /Users/Shared/BraveBrand/Agents/Simon/content-workshop/stations/1-idea-garden/RESEARCH_PASS.md. Say plainly what a source does and does not support.",
    "- Never invent a story, statistic or belief, and never write \"Luke thinks\" about your own idea. Keep his words exactly.",
    "- If the idea does not hold up, say so: he reshapes it or sends it back to the garden.",
    "- When he says it is ready: draft the brief for his yes before anything moves. The card stays in the vault until then.",
    "- Deliver a finished script by attaching script.html to your message in this chat (send it with `files`): Luke opens it with one click in the Script viewer plugin, beside the chat. Never hand him a file path or a link to a file on Brave-HQ: he can't open those from his MacBook. Also keep `## Brief` / `## Script` in this Canvas up to date (replace each draft).",
  ].join("\n");

/** Who Explore opens with: the agent in the layout's settings, else Simon. */
export const agentOf = (doc) => {
  const a = ((doc.settings || {}).explore || {}).agent;
  return /^[0-9a-f]{64}$/.test(a || "") ? a : AGENT;
};
/** Agents that also join every new Explore chat to follow it (e.g. the Traffic manager): layout settings.explore.watchers. */
export const watchersOf = (doc, agent) => {
  const w = ((doc.settings || {}).explore || {}).watchers;
  return (Array.isArray(w) ? w : []).filter((x) => /^[0-9a-f]{64}$/.test(x || "") && x !== agent).slice(0, 4);
};

export function parseCards(text) {
  const raw = JSON.parse(String(text).replace(/^\s*```(?:json)?\s*/, "").replace(/\s*```\s*$/, ""));
  if (!raw || !Array.isArray(raw.cards)) throw new Error("The board data has no cards in it.");
  return raw.cards.filter((c) => c && typeof c.id === "string" && typeof c.title === "string");
}

/** Learn's suggestions Canvas, or null when it is missing or not in a form this version knows. Never throws. */
export function parseSuggestions(text) {
  try {
    const d = JSON.parse(String(text).replace(/^\s*```(?:json)?\s*/, "").replace(/\s*```\s*$/, ""));
    if (!d || d.v !== 1 || !Array.isArray(d.suggestions)) return null;
    const lanes = LANES.map(([k]) => k);
    const items = d.suggestions
      .filter((x) => x && typeof x.id === "string" && x.id && typeof x.title === "string" && x.title.trim())
      .map((x) => ({
        id: x.id, title: x.title.trim(), lane: lanes.includes(x.lane) ? x.lane : "data",
        type: x.type === "essay" || x.type === "demo" ? x.type : "", why: typeof x.why === "string" ? x.why : "",
        verified: x.verified !== false, evidence: typeof x.evidence === "string" ? x.evidence : "",
        subtype: typeof x.subtype === "string" ? x.subtype.trim().slice(0, 30) : "",
      }));
    return { read: typeof d.read === "string" ? d.read : "", summary: typeof d.summary === "string" ? d.summary.trim() : "", items };
  } catch { return null; }
}
/** "2026-12-07" as "7 Dec 2026"; anything else as given. */
export const niceDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? `${+m[3]} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2] - 1]} ${m[1]}` : s || "an unknown date";
};
/** What Luke chose for one suggestion: "added", "dismissed" or null. */
export const decisionOf = (doc, id) => {
  const d = (((doc && doc.settings) || {})[`learn:${id}`] || {}).d;
  return d === "added" || d === "dismissed" ? d : null;
};
export const undecided = (doc, sug) => (sug ? sug.items.filter((x) => !decisionOf(doc, x.id)).length : 0);
/** The idea's words when a suggestion goes on the board: the evidence travels with it into Explore. */
export const learnText = (x, read) =>
  [x.title, x.why, `From Learn (station 8), read of ${read || "unknown date"}.${x.evidence ? ` Evidence: ${x.evidence};` : ""} bets in content-workshop/stations/8-learn/LEDGER.md.`]
    .filter(Boolean).join("\n\n");

/* The shared layout: maps of entries, each entry stamped with when it changed (`t`). Version 3 added notes and settings;
   earlier plugins refuse it rather than save it without them. */
const PARTS = ["pos", "groups", "chats", "pending", "notes", "settings", "moves", "locks"];
export const emptyDoc = () => ({ v: 3, pos: {}, groups: {}, chats: {}, pending: {}, notes: {}, settings: {}, moves: {}, locks: {} });
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
/** Newest change to each entry wins; equal times pick the same side on every device. */
export function merge(a, b) {
  const out = emptyDoc();
  for (const part of PARTS) {
    const A = isObj(a && a[part]) ? a[part] : {}, B = isObj(b && b[part]) ? b[part] : {};
    for (const id of [...new Set([...Object.keys(A), ...Object.keys(B)])].sort()) {
      const x = isObj(A[id]) ? A[id] : null, y = isObj(B[id]) ? B[id] : null;
      if (!x || !y) { if (x || y) out[part][id] = x || y; continue; }
      const tx = x.t || 0, ty = y.t || 0;
      out[part][id] = tx !== ty ? (tx > ty ? x : y) : stable(x) >= stable(y) ? x : y;
    }
  }
  return out;
}
export const stable = (x) => (isObj(x) ? "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + stable(x[k])).join(",") + "}" : JSON.stringify(x) || "null");
export const parseDoc = (text) => {
  const d = JSON.parse(text);
  if (!isObj(d) || (d.v !== 2 && d.v !== 3)) throw new Error("The saved board is in a form this version doesn't know. Update the plugin.");
  return merge(emptyDoc(), d);
};
/** Ideas added on the board itself, as cards: the title is the first line, the words are kept exactly. */
export const ownIdeas = (doc) =>
  Object.entries((doc && doc.pending) || {})
    .filter(([, q]) => q && !q.done && typeof q.text === "string" && q.text.trim())
    .map(([id, q]) => {
      const first = q.text.trim().split("\n")[0];
      return { id, title: first.length > 90 ? first.slice(0, 87) + "…" : first, words: q.text, kind: "unsorted", own: true };
    });
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch {} };

/** A version-1 layout on this device, as entries any newer change replaces. */
export function fromV1(old) {
  const d = emptyDoc();
  if (!isObj(old)) return d;
  for (const [id, p] of Object.entries(old.pos || {})) if (isObj(p)) d.pos[id] = { x: p.x, y: p.y, g: p.g || null, where: p.where || "canvas", t: 2 };
  for (const g of old.groups || []) d.groups[g.id] = { name: g.name, t: 2 };
  for (const [id, chat] of Object.entries(old.chats || {})) if (typeof chat === "string") d.chats[id] = { chat, t: 2 };
  return d;
}

/** Keeps cards and layout current for one connection; tells `changed` when either moves. */
export function createStore(session, scope, changed) {
  const key = `${KEY2}:${scope}`;
  const local = read(key);
  let doc = merge(emptyDoc(), local || fromV1(read(`${KEY}:${scope}`)));
  let remote = "", cards = null, cardsRev = "", sug = null, sugRev = "", status = "", closed = false, pushing = false, again = false, timer, retry = 2000, loaded = false, pulling = null, failing = 0, drawn = "";
  const self = {
    doc: () => doc,
    cards: () => cards,
    suggestions: () => sug,
    status: () => status,
    /** Set one entry (stamped now) and save soon. */
    set(part, id, value) {
      doc[part][id] = { ...value, t: Math.max(Date.now(), ((doc[part][id] || {}).t || 0) + 1) };
      keep();
    },
    /** Give a card its first place. Weak: any real change replaces it. */
    place(id, value) {
      if (!doc.pos[id]) { doc.pos[id] = { ...value, t: 1 }; keep(); }
    },
    pull() {
      return (pulling = pulling || pullOnce().finally(() => { pulling = null; }));
    },
    dispose() { closed = true; clearTimeout(timer); write(key, doc); },
  };
  const keep = () => { write(key, doc); schedule(3000); };
  function schedule(ms) {
    if (closed || !loaded) return;
    clearTimeout(timer);
    timer = setTimeout(push, ms);
  }
  const say = (s) => { if (status !== s) { status = s; if (!closed) changed(); } };
  async function pullOnce() {
    try {
      // Suggestions are extra: if their Canvas can't be read, the board carries on without them.
      const [c, l, g] = await Promise.all([session.canvas.read(BOARD), session.canvas.read(LAYOUT), session.canvas.read(SUGGEST).catch(() => undefined)]);
      if (closed) return;
      if (l) {
        const merged = merge(doc, parseDoc(l.content));
        remote = stable(parseDoc(l.content));
        doc = merged;
      }
      loaded = true;
      if (!c) throw new Error("The board has no ideas in it yet.");
      if (c.id !== cardsRev) { cards = parseCards(c.content); cardsRev = c.id; }
      if (g !== undefined) {
        const rev = g ? g.id : "";
        if (rev !== sugRev) { sug = g ? parseSuggestions(g.content) : null; sugRev = rev; }
      }
      write(key, doc);
      if (stable(doc) !== remote) schedule(3000);
      // A save can land even when Workrooms reported it as failed; once the shared copy matches, nothing is waiting.
      else { failing = 0; if (status.startsWith("Not synced")) status = ""; }
      status = status.startsWith("Couldn't load") ? "" : status;
      // Draw again only when something on the board is different: a full redraw every poll made dragging stutter.
      const seen = stable(doc) + "\n" + cardsRev + "\n" + sugRev + "\n" + status;
      if (seen !== drawn) { drawn = seen; changed(); }
    } catch (e) {
      if (!closed) say(`Couldn't load the latest. ${(e && e.message) || e}`);
      if (!cards) throw e;
    }
  }
  async function push() {
    if (closed) return;
    if (pushing) { again = true; return; }
    pushing = true;
    try {
      const head = await session.canvas.read(LAYOUT);
      if (closed) return;
      if (head) doc = merge(doc, parseDoc(head.content));
      // Workrooms refuses two saves of one Canvas in the same second: wait instead of counting it as a failure.
      if (head && head.created_at * 1000 > Date.now() - 1100) { pushing = false; again = false; return schedule(1200); }
      const body = stable(doc);
      if (!head || stable(parseDoc(head.content)) !== body) {
        try {
          await session.canvas.save(LAYOUT, body, head ? head.id : undefined);
        } catch (e) {
          // Workrooms gives up waiting for the relay's receipt, or a later read picks another copy, though the save
          // often landed all the same: look before calling it a failure.
          const now = await session.canvas.read(LAYOUT).catch(() => null);
          if (!now || stable(parseDoc(now.content)) !== body) throw e;
        }
      }
      remote = body;
      retry = 2000;
      failing = 0;
      write(key, doc);
      say("");
    } catch (e) {
      // A conflict or a slow relay: what changed is kept on this device and tried again, quietly.
      // Say so only when nothing has got through for over a minute.
      failing = failing || Date.now();
      if (Date.now() - failing > 60000) say(`Not synced yet. ${(e && e.message) || e}`);
      retry = Math.min(60000, retry * 2);
      again = false;
      schedule(retry);
    } finally {
      pushing = false;
      if (again) { again = false; schedule(500); }
    }
  }
  return self;
}

/* ---------- The workshop: every piece of content as a card in the column of the station it's at. ---------- */

export const STATIONS = [
  ["idea", "Idea garden"], ["script", "Script desk"], ["shoot", "Shoot"], ["edit", "Edit"],
  ["clips", "Clips"], ["package", "Package"], ["publish", "Publish"], ["learn", "Learn"],
];
export const DOT = {
  idea: ["#0E7A45", "Idea"], long: ["#3D8BFF", "Long video"], clip: ["#F2B705", "Clip or post"],
  thumb: ["#EB86C7", "Thumbnails"], lesson: ["#FF8A00", "Learn suggestion"],
  edit: ["#A78BFA", "Edit in Cutline"], reel: ["#FF5C8A", "Reel or post"],
};
// Content OS card status -> station (see content-workshop/AGENTS.md, Stations).
const AT = {
  idea: 1, waiting_for_luke: 1, ready_to_shoot: 2, in_progress: 2, ready_to_edit: 3, for_review: 3, revision: 3,
  ready_to_post: 5, angles: 5, scheduled: 6, published: 7,
};
const NEEDS = new Set(["waiting_for_luke", "for_review"]);
const LEARN_DAYS = 45;

/** Every dot: { id, title, station, type, needs, since, open }. `open` says what a click opens. */
export function workshopItems(data, doc, sug, now = Date.now()) {
  const out = [], pos = (doc && doc.pos) || {}, chats = (doc && doc.chats) || {};
  const live = (id) => { const p = pos[id]; return !p || (!p.into && (p.where || "canvas") === "canvas"); };
  const chatOf = (id) => (chats[id] && chats[id].chat) || null;
  const idea = (id, title, created) => {
    if (!live(id)) return;
    const chat = chatOf(id);
    // An idea being explored in its own chat is at the script desk.
    out.push({ id, title, station: chat ? 1 : 0, type: "idea", needs: false, since: created || "", open: chat ? { chat } : { garden: true } });
  };
  for (const c of (data && data.cards) || []) if (!c.parked || (pos[c.id] && pos[c.id].where === "canvas")) idea(c.id, c.title, c.created);
  for (const c of ownIdeas(doc)) idea(c.id, c.title, "");
  for (const p of (data && data.pipeline) || []) {
    const kid = !!p.parent;
    let st = kid ? (p.status === "published" || p.status === "scheduled" ? -1 : 4) : AT[p.status];
    if (st === undefined || st < 0) continue;
    const since = Date.parse(p.since || "");
    if (st === 7 && (isNaN(since) || now - since > LEARN_DAYS * 864e5)) continue;
    const link = p.youtube || p.script || p.link || "";
    out.push({ id: p.id, title: p.title, station: st, type: kid ? (p.type === "thumbnail" ? "thumb" : "clip") : "long", needs: NEEDS.has(p.status), since: p.since || "", open: link ? { link } : null, status: p.status });
  }
  if (sug) for (const x of sug.items) if (!decisionOf(doc, x.id)) out.push({ id: "learn:" + x.id, title: x.title, station: 7, type: "lesson", needs: true, since: sug.read || "", open: { garden: true } });
  // What's really out and really being cut (tools/live-feed.py): YouTube, Social studio, Cutline. Truer than the cards,
  // so a published card is dropped when the live list has published videos.
  const feed = data && data.live;
  if (feed) {
    const yt = Array.isArray(feed.youtube) ? feed.youtube : [];
    if (yt.length) for (let i = out.length - 1; i >= 0; i--) if (out[i].status === "published") out.splice(i, 1);
    for (const v of yt) out.push({ id: v.id, title: v.title, station: 7, type: "long", needs: false, since: v.at, open: { link: v.url }, status: "published", thumb: v.thumb, wide: true, brand: "bravebrand", live: true });
    for (const p of Array.isArray(feed.social) ? feed.social : [])
      out.push({ id: p.id, title: p.title, station: 6, type: "reel", needs: false, since: p.at, open: p.links && p.links[0] ? { link: p.links[0].url } : null,
        status: p.status === "scheduled" ? "scheduled" : "posted", thumb: p.thumb || null, brand: p.brand, platforms: p.platforms || [], when: p.at, live: true });
    for (const e of Array.isArray(feed.edits) ? feed.edits : [])
      out.push({ id: e.id, title: e.title, station: e.clip ? 4 : 3, type: e.clip ? "clip" : "edit", needs: false, since: e.at, open: { link: e.url },
        status: e.rendered ? "exported" : "editing", thumb: e.thumb || null, brand: e.brand, who: e.who, project: e.project || "", cut: e.id.replace(/^cut:/, "") });
  }
  // Handoffs made by dragging (doc.moves) and edits Luke has locked (doc.locks).
  const moves = (doc && doc.moves) || {}, locks = (doc && doc.locks) || {};
  for (const it of out.slice()) {
    if (locks[it.id] && locks[it.id].on) it.locked = true;
    const m = moves[it.id];
    if (m && m.chat && typeof m.to === "number" && m.to > it.station) {
      it.station = m.to; it.handed = m.kind; it.open = { chat: m.chat }; it.who = m.kind === "package" ? "Package desk" : "Otto"; it.needs = false; it.live = false;
    }
    const c = moves["clips:" + it.id];
    if (c && c.chat) {
      it.clipsAsked = true;
      out.push({ id: "clips:" + it.id, title: `Clips from ${it.title}`, station: 4, type: "clip", needs: false, since: c.at || "", open: { chat: c.chat }, handed: "clips", who: "Otto", brand: it.brand });
    }
  }
  return out;
}

/** May `it` be dropped on station `to`? `kind` names the handoff; `why` says why not (empty: say nothing). */
export function dropRule(it, to) {
  const from = it.station;
  if (to === from) return { ok: false, why: "" };
  if (it.live) return { ok: false, why: "This one is live on YouTube or Social studio, so it stays where it really is." };
  if (it.handed) return { ok: false, why: "Already handed over. Open the card to see its chat." };
  if (to < from) return { ok: false, why: "Cards only move forward. Tell the desk in its chat what needs redoing." };
  if (to === 5 && (it.type === "clip" || it.type === "reel" || it.type === "thumb")) return { ok: false, why: "Package is for long-form YouTube videos, so clips don't go there." };
  if (from === 2 && to === 3 && it.type === "long") return { ok: true, kind: "edit" };
  if (from === 3 && to === 4 && it.type === "edit") return it.clipsAsked ? { ok: false, why: "Otto already has the clips for this one." } : { ok: true, kind: "clips" };
  if (from === 3 && to === 5 && it.type === "edit") return it.locked ? { ok: true, kind: "package" } : { ok: false, why: "Lock the edit first (the lock on its card): only a finished long-form edit goes to Package." };
  if (from === 5 && to === 6) return { ok: false, why: "Sending to YouTube as unlisted comes with the next backend update." };
  return { ok: false, why: to === from + 1 ? "That handoff isn't on the board yet." : "One station at a time." };
}

/** The chat a handoff opens: its name, who is briefed, the first message and the chat's Canvas. */
export function brief(kind, it) {
  const t = it.title || "Untitled";
  const link = it.open && it.open.link ? it.open.link : "";
  if (kind === "edit") {
    const text = `The shoot for "${t}" is done and the recording is in Cutline (look for the newest "Recording …" project).${link ? ` Script and notes: ${link}` : ""}\n\nStart with your edit plan, not cuts. Read the whole transcript first, then give me:\n1. The structure you propose, with timestamps\n2. What to cut and why (dead air, repeats, tangents)\n3. Where the hook and the payoff are\n4. Anything you're unsure of\n\nWait for my go before you cut. (Edit plan first: content-workshop AGENTS.md.)`;
    return { name: `✂️ Edit · ${t}`, agent: OTTO, who: "Otto", text, canvas: `# Edit · ${t}\n\nHanded over from the Workshop board.\n\n${text}\n` };
  }
  if (kind === "clips") {
    const text = `Cut clips from "${t}": ${link}\n\nFirst a short list of the moments you'd pull, with timestamps and why each works as a reel. Wait for my go before you cut.`;
    return { name: `🎬 Clips · ${t}`, agent: OTTO, who: "Otto", text, canvas: `# Clips · ${t}\n\n${text}\n` };
  }
  const text = `Package "${t}" for YouTube. The locked edit is in Cutline: ${link}${it.cut ? ` (project ${it.cut}; read the transcript there)` : ""}\n\nSame as the Long Way: titles across angles first, then the thumbnail brief and description once I've picked.`;
  return { name: `📦 Package · ${t}`, agent: PACKAGE_DESK, who: "the Package desk", text, canvas: `# Package · ${t}\n\n${text}\n` };
}

const ST_ICON = {
  idea: '<path d="M-4 7h8M-3 10h6M0-10a7 7 0 0 0-4 12.7V5h8V2.7A7 7 0 0 0 0-10z"/>',
  script: '<path d="M5-9l4 4-11 11h-4v-4z"/><path d="M2-6l4 4"/>',
  shoot: '<rect x="-10" y="-6" width="14" height="12" rx="2"/><path d="M4-2l6-4v12l-6-4z"/>',
  edit: '<circle cx="-6" cy="6" r="3"/><circle cx="6" cy="6" r="3"/><path d="M-4 4L8-9M4 4L-8-9"/>',
  clips: '<rect x="-9" y="-9" width="18" height="18" rx="3"/><path d="M-3-4l7 4-7 4z"/>',
  package: '<rect x="-10" y="-8" width="20" height="16" rx="2"/><circle cx="-4" cy="-2" r="2"/><path d="M-10 6l6-5 5 4 3-2 6 5"/>',
  publish: '<path d="M10-10L-10-2l7 3 3 7z"/><path d="M10-10L-3 1"/>',
  learn: '<path d="M-10 9h20M-7 9V2M-2 9V-3M3 9V-7M8 9V-1"/>',
};
// One colour per station (column header and its count), so the line reads left to right at a glance.
export const ST_COL = ["#34C77B", "#8B7CFF", "#FF6B6B", "#F2B705", "#FF8A00", "#EB86C7", "#3D8BFF", "#2EC4B6"];
// Who has a piece at each station: [name, initials, colour]. Ideas still in the garden are Luke's.
export const ST_WHO = [["Luke", "L", "#BDDDF0"], ["Script desk", "SD", "#8B7CFF"], ["Luke", "L", "#BDDDF0"], ["Otto", "O", "#F2B705"],
  ["Otto", "O", "#F2B705"], ["Package desk", "PD", "#EB86C7"], ["Luke", "L", "#BDDDF0"], ["Learn", "Le", "#2EC4B6"]];
const WB_CSS = `
.wb{position:relative;width:100%;height:100%;min-height:70vh;display:flex;flex-direction:column;color:var(--text-standard);background:var(--surface-base);font-family:"BB Geist","Inter Variable",system-ui,sans-serif;font-size:13.5px}
.wb *{box-sizing:border-box}
.wb-top{display:flex;align-items:center;gap:14px;padding:14px 22px;border-bottom:1px solid color-mix(in srgb,currentColor 10%,transparent)}
.wb-top b{font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:600}
.wb-top .sub{color:var(--text-subtle);font-size:12.5px}
.wb-top .sp{flex:1}
.wb-key{display:flex;gap:14px;flex-wrap:wrap;color:var(--text-subtle);font-size:12px}.wb-key span{display:flex;align-items:center;gap:6px}.wb-key i{width:8px;height:8px;border-radius:2px}
.wb-cols{flex:1;min-height:0;display:flex;gap:10px;padding:14px 16px 16px;overflow-x:auto;overflow-y:hidden}
.wb-col{flex:0 0 268px;display:flex;flex-direction:column;min-height:0;border-radius:12px;background:color-mix(in srgb,currentColor 3.5%,var(--surface-base))}
.wb-ch{display:flex;align-items:center;gap:8px;padding:11px 12px 9px;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;font-weight:600}
.wb-ch svg{width:18px;height:18px;flex:none}.wb-ch svg *{fill:none;stroke:var(--c);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wb-ch .n{color:var(--text-subtle);font-weight:500;letter-spacing:0}
.wb-ch .need{margin-left:auto;background:#BDDDF0;color:#16314C;border-radius:99px;padding:1px 8px;font-size:11px;letter-spacing:0;text-transform:none}
.wb-ch::after{content:"";position:absolute}
.wb-bar{height:3px;margin:0 12px 8px;border-radius:3px;background:var(--c)}
.wb-list{flex:1;min-height:0;overflow-y:auto;padding:2px 8px 10px;display:flex;flex-direction:column;gap:8px}
.wb-empty{color:var(--text-subtle);font-size:12.5px;padding:6px 6px}
.wb-card{flex:none;text-decoration:none;position:relative;text-align:left;font:inherit;color:inherit;width:100%;border:1px solid color-mix(in srgb,currentColor 9%,transparent);background:var(--surface-panel);border-radius:10px;padding:10px 11px 9px 13px;cursor:pointer;display:grid;gap:8px;overflow:hidden;transition:border-color .12s,transform .12s}
.wb-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--k)}
.wb-card:hover,.wb-card:focus-visible{border-color:color-mix(in srgb,var(--k) 70%,transparent);outline:none;transform:translateY(-1px)}
.wb-card.needs{box-shadow:0 0 0 1.5px #BDDDF0 inset}
.wb-t{font-size:13.5px;line-height:1.35;font-weight:500;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;padding-right:26px}
.wb-av{position:absolute;top:9px;right:9px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:9.5px;font-weight:700;color:#16314C;background:var(--a)}
.wb-f{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:var(--text-subtle)}
.wb-chip{display:inline-flex;align-items:center;gap:5px;border-radius:6px;padding:2px 7px;background:color-mix(in srgb,var(--k) 18%,transparent);color:color-mix(in srgb,var(--k) 55%,var(--text-standard))}
.wb-chip i{width:6px;height:6px;border-radius:50%;background:var(--k)}
.wb-chip.you{background:#BDDDF0;color:#16314C}
.wb-img{display:block;width:calc(100% + 24px);margin:-10px -11px 0 -13px;aspect-ratio:16/9;object-fit:cover;background:color-mix(in srgb,currentColor 8%,transparent)}
.wb-row{display:flex;gap:10px;align-items:flex-start}.wb-row .wb-t{flex:1}
.wb-mini{flex:none;width:64px;aspect-ratio:16/9;border-radius:5px;object-fit:cover;background:color-mix(in srgb,var(--k) 22%,transparent)}
.wb-mini.tall{width:36px;aspect-ratio:9/16}
.wb-card.has-img .wb-t{padding-right:0}.wb-card.has-img .wb-av{top:auto;bottom:9px}
.wb-chip.brand{background:color-mix(in srgb,#C9A227 22%,transparent);color:color-mix(in srgb,#C9A227 70%,var(--text-standard))}
.wb-seg{display:flex;gap:2px;background:color-mix(in srgb,currentColor 6%,transparent);border-radius:8px;padding:2px}
.wb-seg button{font:inherit;font-size:12px;border:0;background:transparent;color:var(--text-subtle);padding:4px 10px;border-radius:6px;cursor:pointer}
.wb-seg button.on{background:var(--surface-panel);color:var(--text-standard)}
.wb-col.drop-ok{box-shadow:0 0 0 2px var(--c) inset;background:color-mix(in srgb,var(--c) 10%,var(--surface-base))}
.wb-col.drop-no{box-shadow:0 0 0 2px color-mix(in srgb,currentColor 18%,transparent) inset;opacity:.7}
.wb-card.dragging{opacity:.45}
.wb-lock{display:inline-grid;place-items:center;width:22px;height:20px;border-radius:5px;cursor:pointer;color:var(--text-subtle);background:color-mix(in srgb,currentColor 6%,transparent)}
.wb-lock svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wb-lock:hover{color:var(--text-standard)}.wb-lock.on{color:#16314C;background:#9FD8B4}
.wb-chip.locked{background:color-mix(in srgb,#9FD8B4 25%,transparent);color:color-mix(in srgb,#9FD8B4 70%,var(--text-standard))}
.wb-toast{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;max-width:min(560px,90%);padding:10px 12px 10px 16px;border-radius:10px;background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 14%,transparent);box-shadow:0 8px 28px rgba(0,0,0,.35);font-size:13px;z-index:5}
.wb-toast[hidden]{display:none}
.wb-toast button{font:inherit;font-size:12.5px;font-weight:600;border:0;border-radius:7px;padding:5px 11px;cursor:pointer;background:#BDDDF0;color:#16314C;flex:none}
.wb-note{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:10px;padding:24px;color:var(--text-subtle)}
`;
const STATUS_WORDS = {
  idea: "Idea, not scripted yet", waiting_for_luke: "Waiting on you", ready_to_shoot: "Ready to shoot", in_progress: "Being shot or made",
  ready_to_edit: "Ready to edit", for_review: "Cut ready for your review", revision: "Being revised", ready_to_post: "Ready to post",
  angles: "Titles and angles", scheduled: "Scheduled", published: "Published", posted: "Posted",
  editing: "In Cutline", exported: "Exported",
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ago = (s) => { const t = Date.parse(s || ""); if (isNaN(t)) return ""; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? "today" : d === 1 ? "1 day" : `${d} days`; };

/** Draws the board in `root`: one column per station, one card per piece. `open(item)` runs on click. */
/** `hooks.handoff(item, kind)` briefs the next desk (a promise of the chat id); `hooks.lock(item, on)` marks an edit locked. */
export function mountBoard(root, open, hooks = {}) {
  root.innerHTML = `<div class="wb-top"><b>The workshop</b><span class="sub"></span><span class="sp"></span><div class="wb-key"></div><div class="wb-seg" role="group" aria-label="Whose work"><button type="button" data-b="all">All</button><button type="button" data-b="bravebrand">BraveBrand</button><button type="button" data-b="paul-counsel">Paul Counsel</button></div></div><div class="wb-cols"></div><div class="wb-toast" role="status" hidden></div>`;
  const cols = root.querySelector(".wb-cols"), sub = root.querySelector(".sub");
  let items = [];
  const BKEY = "bravebrand.workshop.brand";
  let brand = (() => { try { return localStorage.getItem(BKEY) || "all"; } catch { return "all"; } })();
  const seg = root.querySelector(".wb-seg");
  const paintSeg = () => seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.b === brand));
  seg.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; brand = b.dataset.b; try { localStorage.setItem(BKEY, brand); } catch {} paintSeg(); draw(); };
  paintSeg();
  const WHO = { Otto: ["Otto", "O", "#F2B705"], Claude: ["Claude", "C", "#D97757"], Luke: ["Luke", "L", "#BDDDF0"], "Package desk": ["Package desk", "PD", "#EB86C7"] };
  const HANDED = { edit: "Briefed Otto: edit plan first", clips: "Asked Otto for clips", package: "With the Package desk" };
  const toast = root.querySelector(".wb-toast");
  let dragIt = null, toastTimer = 0, waiting = null;
  function say(html, ms = 6000) {
    clearTimeout(toastTimer);
    toast.innerHTML = html; toast.hidden = false;
    if (ms) toastTimer = setTimeout(() => { toast.hidden = true; }, ms);
  }
  toast.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.do === "undo" && waiting) { clearTimeout(waiting.timer); waiting = null; say("Undone. Nothing was sent.", 3000); }
    else if (b.dataset.do === "open" && b.dataset.chat) { toast.hidden = true; open({ open: { chat: b.dataset.chat } }); }
  };
  /** A drop waits 10 seconds for Undo, then briefs the desk. One at a time. */
  function hand(it, kind) {
    if (waiting) { clearTimeout(waiting.timer); fire(waiting); }
    const who = kind === "package" ? "the Package desk" : "Otto";
    const w = { it, kind, timer: 0 };
    let left = 10;
    const tick = () => say(`<span>Briefing ${who} on <b>${esc(it.title)}</b> in ${left}s</span><button type="button" data-do="undo">Undo</button>`, 0);
    tick();
    w.timer = setInterval(() => { left -= 1; if (left > 0) tick(); else { clearInterval(w.timer); if (waiting === w) { waiting = null; fire(w); } } }, 1000);
    waiting = w;
  }
  function fire(w) {
    clearInterval(w.timer);
    const who = w.kind === "package" ? "the Package desk" : "Otto";
    say(`<span>Opening a chat with ${who}…</span>`, 0);
    Promise.resolve(hooks.handoff ? hooks.handoff(w.it, w.kind) : Promise.reject(new Error("This board can't hand over yet.")))
      .then((chat) => say(`<span>Briefed ${who} on <b>${esc(w.it.title)}</b>.</span><button type="button" data-do="open" data-chat="${esc(chat || "")}">Open chat</button>`, 12000))
      .catch((e) => say(`<span>Couldn't brief ${who}. ${esc((e && e.message) || e)}</span>`, 12000));
  }
  const clearDrop = () => cols.querySelectorAll(".wb-col").forEach((c) => c.classList.remove("drop-ok", "drop-no"));
  const day = (s) => { const t = new Date(s); return isNaN(t) ? "" : t.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); };
  const PL = { instagram: "IG", facebook: "FB", youtube: "YT" };
  const svgOf = (icon) => `<svg viewBox="-12 -12 24 24" aria-hidden="true">${ST_ICON[icon]}</svg>`;
  function words(it) {
    if (it.type === "idea") return it.open && it.open.chat ? "In its chat" : "In the garden";
    if (it.handed) return HANDED[it.handed] || "Handed over";
    if (it.type === "lesson") return "Suggestion";
    if ((it.type === "clip" || it.type === "thumb") && it.status === "idea") return "Planned";
    if (it.type === "reel") return `${it.status === "scheduled" ? "Scheduled" : "Posted"} ${day(it.when)}${it.platforms && it.platforms.length ? " · " + it.platforms.map((x) => PL[x] || x).join(" ") : ""}`;
    return STATUS_WORDS[it.status] || it.status || "";
  }
  function draw() {
    const keep = [...cols.querySelectorAll(".wb-list")].map((l) => l.scrollTop), keepX = cols.scrollLeft;
    cols.replaceChildren();
    STATIONS.forEach(([icon, name], i) => {
      const shown = brand === "all" ? items : items.filter((z) => (z.brand || "bravebrand") === brand);
      const here = shown.filter((z) => z.station === i).sort((a, b) => (b.needs - a.needs) || String(b.since).localeCompare(String(a.since)));
      const needs = here.filter((z) => z.needs).length;
      const col = document.createElement("section");
      col.className = "wb-col";
      col.style.setProperty("--c", ST_COL[i]);
      col.innerHTML = `<div class="wb-ch">${svgOf(icon)}<span>${esc(name)}</span><span class="n">${here.length}</span>${needs ? `<span class="need">${needs} need${needs === 1 ? "s" : ""} you</span>` : ""}</div><div class="wb-bar"></div><div class="wb-list"></div>`;
      const list = col.querySelector(".wb-list");
      col.addEventListener("dragover", (e) => {
        if (!dragIt) return;
        const r = dropRule(dragIt, i);
        if (!r.ok && !r.why) return;
        e.preventDefault();
        if (!col.classList.contains(r.ok ? "drop-ok" : "drop-no")) { clearDrop(); col.classList.add(r.ok ? "drop-ok" : "drop-no"); }
      });
      col.addEventListener("drop", (e) => {
        e.preventDefault();
        const it = dragIt; dragIt = null; clearDrop();
        if (!it) return;
        const r = dropRule(it, i);
        if (r.ok) hand(it, r.kind); else if (r.why) say(`<span>${esc(r.why)}</span>`);
      });
      if (!here.length) list.innerHTML = `<div class="wb-empty">Nothing here</div>`;
      for (const it of here) {
        const who = (it.who && WHO[it.who]) || ST_WHO[i], since = it.type === "reel" ? "" : ago(it.since);
        const b = document.createElement(it.open && it.open.link ? "a" : "button");
        if (it.open && it.open.link) { b.href = it.open.link; b.target = "_blank"; b.rel = "noreferrer"; } else b.type = "button";
        b.className = "wb-card" + (it.needs ? " needs" : "");
        b.style.setProperty("--k", DOT[it.type][0]);
        b.style.setProperty("--a", who[2]);
        b.title = `${it.title}\n${DOT[it.type][1]} · ${name} · ${words(it)}${since ? ` · ${since}` : ""}${it.open ? "" : " · no link on the card yet"}`;
        const img = it.thumb && /^(https:|data:image\/)/.test(it.thumb) ? it.thumb : "";
        const tall = it.type === "reel" || it.type === "clip" ? " tall" : "";
        const title = `<div class="wb-t">${esc(it.title || "Untitled")}</div>`;
        const top = img && it.wide ? `<img class="wb-img" src="${esc(img)}" alt="" loading="lazy">${title}`
          : (it.type === "reel" || it.type === "edit" || (it.type === "clip" && it.who)) ? `<div class="wb-row">${img ? `<img class="wb-mini${tall}" src="${esc(img)}" alt="" loading="lazy">` : `<span class="wb-mini${tall}"></span>`}${title}</div>`
          : title;
        if (img && it.wide) b.classList.add("has-img");
        b.innerHTML = `${top}<span class="wb-av" title="${esc(who[0])}">${esc(who[1])}</span><div class="wb-f">${it.needs ? `<span class="wb-chip you">Needs you</span>` : ""}${it.brand === "paul-counsel" ? `<span class="wb-chip brand">Paul</span>` : ""}${it.locked && !it.handed ? `<span class="wb-chip locked">Locked</span>` : ""}<span class="wb-chip"><i></i>${esc(DOT[it.type][1])}</span><span>${esc(words(it))}</span>${since ? `<span>· ${esc(since)}</span>` : ""}${it.project ? `<span>· ${esc(it.project)}</span>` : ""}</div>`;
        if (!(it.open && it.open.link)) b.onclick = () => { if (it.open) open(it); };
        if (!it.live && !it.handed) {
          b.draggable = true;
          b.addEventListener("dragstart", (e) => { dragIt = it; b.classList.add("dragging"); try { e.dataTransfer.setData("text/plain", it.title || ""); e.dataTransfer.effectAllowed = "move"; } catch {} });
          b.addEventListener("dragend", () => { dragIt = null; b.classList.remove("dragging"); clearDrop(); });
        } else b.draggable = false;
        if (it.type === "edit" && !it.handed && hooks.lock) {
          const l = document.createElement("span");
          l.className = "wb-lock" + (it.locked ? " on" : "");
          l.setAttribute("role", "button");
          l.tabIndex = 0;
          l.title = it.locked ? "Locked: the edit is final. Click to unlock." : "Lock this edit when it's final, so it can go to Package.";
          l.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${it.locked ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.5-2"}"/></svg>`;
          const flip = (e) => { e.preventDefault(); e.stopPropagation(); hooks.lock(it, !it.locked); it.locked = !it.locked; draw(); };
          l.onclick = flip;
          l.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") flip(e); };
          b.querySelector(".wb-f").prepend(l);
        }
        list.append(b);
      }
      cols.append(col);
    });
    [...cols.querySelectorAll(".wb-list")].forEach((l, k) => { l.scrollTop = keep[k] || 0; });
    cols.scrollLeft = keepX;
    const all = items;
    items = brand === "all" ? all : all.filter((z) => (z.brand || "bravebrand") === brand);
    const needs = items.filter((z) => z.needs).length;
    sub.textContent = `${items.length} piece${items.length === 1 ? "" : "s"} in the loop${needs ? ` · ${needs} need${needs === 1 ? "s" : ""} you` : ""}`;
    const used = new Set(items.map((z) => z.type));
    root.querySelector(".wb-key").innerHTML = Object.entries(DOT).filter(([k]) => used.has(k)).map(([, [c, n]]) => `<span><i style="background:${c}"></i>${n}</span>`).join("");
    items = all;
  }
  return {
    update(next) { const sig = JSON.stringify(next); if (sig === this.sig) return; this.sig = sig; items = next; draw(); },
    dispose() { root.replaceChildren(); },
  };
}



export function apply(ctx) {
  const React = ctx.react;
  const h = React.createElement;
  // Geist, the Digital Home's font. Workrooms only allows its own font files, so it is loaded from bytes, not a URL.
  ctx.effect(() => {
    let face = null;
    try {
      const bin = atob(GEIST);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      face = new FontFace("BB Geist", bytes.buffer, { weight: "100 900", style: "normal" });
      document.fonts.add(face);
      face.load().catch(() => {});
    } catch {}
    return () => { if (face) document.fonts.delete(face); };
  });

  function Garden() {
    const host = React.useRef(null);
    const [snap, setSnap] = React.useState(() => ctx.relay.snapshot());
    React.useEffect(() => ctx.relay.subscribe(() => setSnap(ctx.relay.snapshot())), []);
    const [view, setView] = React.useState({ loaded: false, error: "" });
    const store = React.useRef(null);
    const board = React.useRef(null);
    const live = React.useRef(snap);
    live.current = snap;
    const ready = snap.status === "ready";
    const load = () => store.current && store.current.pull().catch((e) => setView((v) => ({ ...v, error: String((e && e.message) || e) })));
    React.useEffect(() => {
      if (!ready) return undefined;
      const s = createStore(snap.session, snap.scope || "", () => {
        if (store.current !== s || !s.cards()) return;
        if (board.current) board.current.update();
        else board.current = mount(host.current, s, api);
        setView({ loaded: true, error: "" });
      });
      store.current = s;
      const api = {
        scope: snap.scope || "",
        refresh: () => s.pull(),
        explore: (card, more, existing, created) => explore(live.current, card, more, existing, created, agentOf(s.doc()), watchersOf(s.doc(), agentOf(s.doc()))),
        // Only a loaded list can say a chat is gone; until then assume it is there, so no second chat is made.
        exists: (id) => {
          const list = live.current.session.channels.list();
          return list.status !== "ready" || list.channels.some((c) => c.id === id && !c.archived);
        },
      };
      load();
      const tick = () => document.visibilityState !== "hidden" && load();
      const timer = setInterval(tick, POLL_MS);
      window.addEventListener("focus", tick);
      return () => {
        clearInterval(timer);
        window.removeEventListener("focus", tick);
        if (board.current) board.current.dispose();
        board.current = null;
        s.dispose();
        if (store.current === s) store.current = null;
      };
    }, [ready, snap.session, snap.scope]);
    return h(
      "div",
      { className: "ig" },
      h("style", null, CSS),
      h("div", { ref: host, style: { position: "absolute", inset: 0 } }),
      !view.loaded && h("div", { className: "ig-note" }, h("p", null, view.error ? `Couldn't load your ideas. ${view.error}` : ready ? "Loading your ideas…" : "Connecting to Workrooms…"), view.error && h("button", { type: "button", onClick: () => { setView({ loaded: false, error: "" }); load(); } }, "Try again")),
    );
  }

  function go(snap, id) {
    return ctx.navigation.open({ version: 1, kind: "conversation", scope: { communityOrigin: snap.origin, viewer: snap.viewer }, channelId: id });
  }

  /** Opens the idea's chat, or starts it: create with the agent as a member, Canvas, first message, then open. */
  async function explore(snap, card, more, existing, created, agent, watchers) {
    if (snap.status !== "ready") throw new Error("Workrooms isn't connected yet.");
    if (existing) {
      await go(snap, existing);
      return existing;
    }
    const id = crypto.randomUUID();
    const s = snap.session;
    const canvas = canvasFor(card, more);
    const { ready } = s.channelWrites.start(id, `💡 ${card.title}`.slice(0, 110), [agent, ...(watchers || [])], undefined, true, { canvas, apply: () => s.canvas.save(id, canvas, undefined) });
    await ready;
    created(id);
    // Send only once the chat really exists, so a failure never leaves a stray message.
    s.messages.send(id, `I want to explore this idea: ${card.title}. It's in this chat's Canvas. Interview me, one question at a time.`, [agent]);
    await go(snap, id);
    return id;
  }


  /** The workshop page: reads the board's three Canvases and draws the station board. Dragging a card forward
   * briefs the next desk in a new chat; the move and edit locks are kept in the shared layout (`moves`, `locks`). */
  function Workshop() {
    const host = React.useRef(null);
    const [snap, setSnap] = React.useState(() => ctx.relay.snapshot());
    React.useEffect(() => ctx.relay.subscribe(() => setSnap(ctx.relay.snapshot())), []);
    const [note, setNote] = React.useState("");
    const ready = snap.status === "ready";
    React.useEffect(() => {
      if (!ready || !host.current) return undefined;
      const s = snap.session;
      let gone = false, orbit = null;
      const st = createStore(s, snap.scope || "", () => { if (!gone) load(); });
      const hooks = {
        lock: (it, on) => st.set("locks", it.id, { on }),
        async handoff(it, kind) {
          const b = brief(kind, it);
          const id = crypto.randomUUID();
          const members = [b.agent, ...watchersOf(st.doc(), b.agent)];
          const { ready } = s.channelWrites.start(id, b.name.slice(0, 110), members, undefined, true, { canvas: b.canvas, apply: () => s.canvas.save(id, b.canvas, undefined) });
          await ready;
          const to = kind === "edit" ? 3 : kind === "clips" ? 4 : 5;
          st.set("moves", kind === "clips" ? "clips:" + it.id : it.id, { to, kind, chat: id, at: new Date().toISOString(), title: it.title || "" });
          // Send only once the chat really exists, so a failure never leaves a stray message.
          s.messages.send(id, b.text, [b.agent]);
          load();
          return id;
        },
      };
      const open = (it) => {
        if (it.open && it.open.chat) go(snap, it.open.chat);
        else if (it.open && it.open.garden) ctx.navigation.open({ version: 1, kind: "plugin", pluginId: "bravebrand.idea-garden", pageId: "garden" });
      };
      async function load() {
        try {
          const [c, l, g] = await Promise.all([s.canvas.read(BOARD), s.canvas.read(LAYOUT).catch(() => null), s.canvas.read(SUGGEST).catch(() => null)]);
          if (gone) return;
          if (!c) throw new Error("The board has no data yet.");
          const data = JSON.parse(String(c.content).replace(/^\s*```(?:json)?\s*/, "").replace(/\s*```\s*$/, ""));
          let doc = emptyDoc();
          try { if (l) doc = parseDoc(l.content); } catch {}
          doc = merge(doc, st.doc());
          const sug = g ? parseSuggestions(g.content) : null;
          if (!orbit) orbit = mountBoard(host.current, open, hooks);
          orbit.update(workshopItems(data, doc, sug));
          setNote("");
        } catch (e) {
          if (!gone && !orbit) setNote(`Couldn't load the workshop. ${(e && e.message) || e}`);
        }
      }
      st.pull().catch(() => {});
      load();
      const tick = () => document.visibilityState !== "hidden" && (st.pull().catch(() => {}), load());
      const timer = setInterval(tick, 30000);
      window.addEventListener("focus", tick);
      return () => { gone = true; clearInterval(timer); window.removeEventListener("focus", tick); st.dispose(); if (orbit) orbit.dispose(); };
    }, [ready, snap.session]);
    return h("div", { className: "wb" }, h("style", null, WB_CSS), h("div", { ref: host, style: { position: "absolute", inset: 0, display: "flex", flexDirection: "column" } }), (note || !ready) && h("div", { className: "wb-note" }, note || "Connecting to Workrooms…"));
  }

  ctx.pages.register({ id: "garden", title: "Idea garden", primary: true, layout: "workspace", component: Garden, icon: ICON });
  ctx.pages.register({ id: "workshop", title: "Workshop", primary: true, layout: "workspace", component: Workshop, icon: WORKSHOP_ICON });
}

const WORKSHOP_ICON = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a8f98" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="2" fill="#8a8f98"/><circle cx="19" cy="15" r="2" fill="#8a8f98"/><circle cx="6" cy="18" r="2" fill="#8a8f98"/></svg>');
const ICON = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a8f98" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h1m8-9v1m8 8h1M5.6 5.6l.7.7m12.1-.7-.7.7M9 16a5 5 0 1 1 6 0 3.5 3.5 0 0 0-1 3 2 2 0 0 1-4 0 3.5 3.5 0 0 0-1-3M9.700 17h4.600"/></svg>');

/** The canvas itself, in plain DOM inside `root`. `update()` draws the store again; `dispose()` clears up. */
function mount(root, store, api) {
  const viewKey = `${KEY2}:view:${api.scope}`;
  let v = read(viewKey), sel = null, busy = false, err = "", dragging = false, later = false, gone = false;
  let tool = "select", stamp = STICKERS[0], editing = null, rec = null, last = null, shown = null;
  const picks = new Set();
  if (!v || !(v.z > 0) || !Number.isFinite(v.x) || !Number.isFinite(v.y)) v = null;
  const S = { cards: [], notes: [] };
  const el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const btn = (t, fn, k) => {
    const b = el("button", k, t);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const uid = (p) => p + Date.now() + Math.random().toString(36).slice(2, 6);
  root.replaceChildren();
  const stage = el("div", "ig-stage"), world = el("div", "ig-world"), top = el("div", "ig-top"), bar = el("div", "ig-bar"), tray = el("div", "ig-tray"), pane = el("aside", "ig-panel"), spane = el("aside", "ig-panel ig-sug");
  const dock = el("div", "ig-dock"), strip = el("div", "ig-strip"), tools = el("div", "ig-tools");
  stage.tabIndex = -1;
  stage.append(world);
  pane.setAttribute("aria-label", "Idea");
  tools.setAttribute("role", "toolbar");
  tools.setAttribute("aria-label", "Board tools");
  dock.append(strip, tools);
  // A press here keeps the focus where it is, so text being typed is not cut short.
  dock.onmousedown = (e) => e.preventDefault();
  spane.setAttribute("aria-label", "Suggestions from Learn");
  root.append(stage, top, bar, tray, dock, pane, spane);
  let sugOpen = false, sugAll = false;

  const form = el("form", "ig-add"), input = el("input"), addBtn = el("button", "main", "Add");
  input.placeholder = "Drop an idea…";
  input.setAttribute("aria-label", "New idea");
  addBtn.type = "submit";
  form.append(input, addBtn);
  const addErr = el("span", "ig-err"), note = el("span");
  const sugBtn = btn("Suggestions", () => (sugOpen ? closeSug() : openSug()), "ig-sugbtn");
  top.append(form, sugBtn, addErr, note);
  /** A new idea on the board, as Add makes it: in view, just under the Add box, in the first free spot along the row. */
  function addIdea(text) {
    const id = uid("n");
    store.set("pending", id, { text, at: Date.now() });
    const sx = (60 - v.x) / v.z, sy = (110 - v.y) / v.z, all = [...S.cards.filter(on), ...loose()];
    let x = sx, y = sy, k = 0;
    while (k < 60 && all.some((q) => Math.abs(q.x - x) < W + 10 && Math.abs(q.y - y) < 120)) { k++; x = sx + (k % 5) * 245; y = sy + Math.floor(k / 5) * 150; }
    store.place(id, { x: Math.round(x), y: Math.round(y), g: null, where: "canvas", into: null });
    return id;
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || addBtn.disabled) return;
    addBtn.disabled = true;
    addErr.textContent = "";
    try {
      const id = addIdea(text);
      if (input.value.trim() === text) input.value = "";
      picks.clear(); picks.add(id);
      update();
    } catch (x) {
      addErr.textContent = `Couldn't add it, and your text is still here. ${(x && x.message) || x}`;
    }
    addBtn.disabled = false;
  };
  const refresh = btn("Refresh", async () => {
    refresh.disabled = true;
    note.textContent = "Refreshing…";
    await api.refresh().catch(() => {});
    refresh.disabled = false;
    if (!store.status()) note.textContent = `Up to date, ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    else says();
  });
  bar.append(btn("+", () => zoomMid(1.2)), btn("−", () => zoomMid(0.83)), btn("See all", () => fit()), refresh);
  const says = () => {
    if (store.status()) { note.textContent = store.status(); note.className = "ig-err"; }
    else if (note.className || !note.textContent) { note.className = ""; note.textContent = "Drop one idea on another to group them. Click one to open it."; }
  };

  let measuring = true;
  const H = {}, WD = {}, hOf = (c) => H[c.id] || 96, on = (c) => c.where === "canvas" && !c.root;
  const saveView = () => v && write(viewKey, v);
  /** Every change of the board goes through here, so the last action can be undone. */
  const set = (part, id, value) => {
    if (rec && !rec.some((r) => r.part === part && r.id === id)) rec.push({ part, id, was: store.doc()[part][id] || null });
    store.set(part, id, value);
  };
  function act(label, fn) {
    rec = [];
    try { fn(); } finally {
      if (rec.length) last = { label, items: rec.map((r) => ({ ...r, t: store.doc()[r.part][r.id].t })) };
      rec = null;
    }
    update();
  }
  /** Puts back what the last action changed, except what has changed again since. */
  function undo() {
    if (!last) return;
    const items = last.items;
    last = null;
    for (const r of items) {
      const now = store.doc()[r.part][r.id];
      if (!now || now.t !== r.t) continue;
      if (r.was) store.set(r.part, r.id, r.was);
      else if (r.part === "notes") store.set("notes", r.id, { gone: true });
    }
    picks.clear();
    update();
  }
  const put = (c) => set("pos", c.id, { x: c.x, y: c.y, g: c.g || null, where: c.where, into: c.into || null, c: c.c || null });
  const putNote = (n) => set("notes", n.id, { kind: n.kind, text: n.text, c: n.c || null, x: n.x, y: n.y, on: n.on || null });
  const chats = () => Object.fromEntries(Object.entries(store.doc().chats).filter(([, x]) => x.chat).map(([id, x]) => [id, x.chat]));
  const paint = (e, c) => { if (PAINT[c]) { e.classList.add("paint"); e.style.setProperty("--c", PAINT[c]); } };

  /** Cards from the store: a place for each (new ones get a free spot), and which are combined into another. */
  function build() {
    const doc = store.doc(), seeds = [...store.cards(), ...ownIdeas(doc)];
    const placed = seeds.map((s) => doc.pos[s.id]).filter(Boolean), fresh = !placed.length;
    S.notes = Object.entries(doc.notes)
      .filter(([, q]) => !q.gone && ["text", "sticky", "sticker"].includes(q.kind) && Number.isFinite(q.x) && Number.isFinite(q.y))
      .map(([id, q]) => ({ ...q, id, text: String(q.text || "") }));
    const bits = S.notes.filter((q) => !q.on);
    // New cards line up in rows above what is already there.
    const x0 = Math.min(...placed.map((q) => q.x)), y0 = Math.min(...placed.map((q) => q.y)) - 200;
    const n = {}, o = { opinion: [0, 0], "proof / demo": [860, 40], "utility how-to": [0, 620], unsorted: [860, 430] };
    for (const s of seeds) {
      if (doc.pos[s.id]) continue;
      const kind = COL[s.kind] ? s.kind : "unsorted";
      let x, y;
      if (fresh) {
        const k = (n[kind] = (n[kind] ?? -1) + 1), [ox, oy] = o[kind], cols = kind === "utility how-to" ? 2 : 3;
        x = ox + (k % cols) * 245 + ((k * 37) % 22);
        y = oy + Math.floor(k / cols) * 185 + ((k * 53) % 26);
      } else {
        const all = [...seeds.map((q) => doc.pos[q.id]).filter(Boolean), ...bits];
        let k = 0;
        do { x = x0 + (k % 6) * 245; y = y0 - Math.floor(k / 6) * 185; k++; } while (k < 300 && all.some((q) => Math.abs(q.x - x) < W + 10 && Math.abs(q.y - y) < 170));
      }
      store.place(s.id, { x, y, g: null, where: s.parked ? "park" : "canvas", into: null });
    }
    const ids = new Map(seeds.map((s) => [s.id, s]));
    S.cards = seeds.map((s) => ({ ...s, kind: COL[s.kind] ? s.kind : "unsorted", ...doc.pos[s.id] }));
    const by = new Map(S.cards.map((c) => [c.id, c]));
    for (const c of S.cards) {
      const seen = new Set([c.id]);
      let r = c, loop = false;
      while (r.into && ids.has(r.into)) {
        if (seen.has(r.into)) { loop = true; break; }
        seen.add(r.into);
        r = by.get(r.into);
      }
      c.root = loop || r === c ? null : r.id;
    }
    const here = new Set([...S.cards.filter(on), ...S.notes].map((q) => q.id));
    for (const id of picks) if (!here.has(id)) picks.delete(id);
  }
  const parts = (c) => S.cards.filter((q) => q.root === c.id);
  const mem = (g) => S.cards.filter((c) => c.g === g && on(c));
  const groupOf = (c) => (c.g && store.doc().groups[c.g] && mem(c.g).length > 1 ? c.g : null);
  const groupsOn = () => [...new Set(S.cards.filter(on).map(groupOf).filter(Boolean))];
  const node = (id) => [...world.querySelectorAll(".ig-card,.ig-bit")].find((e) => e.dataset.id === id);
  const box = (g) => {
    const m = mem(g), x = Math.min(...m.map((c) => c.x)) - 18, y = Math.min(...m.map((c) => c.y)) - 46;
    return { x, y, w: Math.max(...m.map((c) => c.x + W)) + 18 - x, h: Math.max(...m.map((c) => c.y + hOf(c))) + 18 - y };
  };
  const rect = (q) => ({ x: q.x, y: q.y, w: q.kind === "sticky" || q.kind === "text" || q.kind === "sticker" ? WD[q.id] || 182 : W, h: hOf(q) });
  const loose = () => S.notes.filter((q) => !q.on);
  const place = () => {
    world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    stage.style.backgroundPosition = `${v.x}px ${v.y}px`;
  };
  /** Draws again from the store, but not under someone's hand: a drag or words being typed finish first. */
  function update() {
    if (gone) return;
    const a = document.activeElement, typing = editing || (a && a.matches && a.matches(".ig-group input") && root.contains(a));
    if (dragging || typing) { later = true; return; }
    later = false;
    build();
    render();
    if (!v) fit();
    if (sel && !busy) {
      if (S.cards.some((c) => c.id === sel)) panel();
      else shut();
    }
    drawSug();
    says();
  }
  /** The Suggestions button (with how many wait for a choice) and, when open, the panel of Learn's cards. */
  function drawSug() {
    const sug = store.suggestions(), doc = store.doc(), n = undecided(doc, sug);
    sugBtn.style.display = sug && sug.items.length ? "" : "none";
    sugBtn.replaceChildren(document.createTextNode("Suggestions"));
    if (n) sugBtn.append(el("span", "ig-badge", String(n)));
    sugBtn.setAttribute("aria-pressed", String(sugOpen));
    if (!sugOpen || !sug) { spane.classList.remove("open"); if (sugOpen && !sug) sugOpen = false; return; }
    root.classList.add("ig-open");
    const keep = spane.querySelector(".ig-body"), scroll = keep ? keep.scrollTop : 0;
    spane.classList.add("open");
    spane.replaceChildren();
    const hd = el("header"), b = el("div", "ig-body"), x = btn("✕", closeSug);
    x.setAttribute("aria-label", "Close");
    hd.append(el("h2", "", "Ideas for this week"), x);
    const intro = el("div", "ig-intro");
    intro.append(el("p", "", sug.summary || "Here's what Learn found in your channel's numbers this week, and what it suggests you make next. Add the ones you like to the board; dismiss the rest and Learn will stop suggesting that kind of thing."));
    intro.append(el("small", "", `From Learn · read of ${niceDate(sug.read)}`));
    b.append(intro);
    const decided = sug.items.filter((q) => decisionOf(doc, q.id));
    if (!n) b.append(el("p", "ig-lab", "Nothing waiting. New suggestions come each Monday."));
    for (const [lane, label] of LANES) {
      const items = sug.items.filter((q) => q.lane === lane && (!decisionOf(doc, q.id) || sugAll));
      if (!items.length) continue;
      b.append(el("div", "ig-lab ig-lane", label));
      for (const q of items) {
        const card = el("div", "ig-scard"), d = decisionOf(doc, q.id);
        card.append(el("b", "", q.title));
        const tags = el("div");
        if (q.type) tags.append(el("span", `ig-pill ${q.type}`, q.type === "essay" ? "Essay" : "Demo"));
        if (q.subtype) tags.append(el("span", "ig-pill sub", q.subtype));
        if (!q.verified) tags.append(el("span", "ig-tag warn", "unverified"));
        if (d) tags.append(el("span", "ig-tag plain", d === "added" ? "on the board" : "dismissed"));
        if (tags.childNodes.length) card.append(tags);
        const [why, dir] = (q.why || "").split(/\s*Title direction:\s*/);
        if (why) card.append(el("small", "", why));
        if (dir) { const t = el("span", "ig-dir"); t.append(el("b", "", "Title direction: "), document.createTextNode(dir)); card.append(t); }
        const r = el("div", "ig-row");
        if (d) r.append(btn("Undo", () => { store.set("settings", `learn:${q.id}`, { d: null }); update(); }));
        else r.append(
          btn("Add to board", () => {
            const id = addIdea(learnText(q, sug.read));
            store.set("settings", `learn:${q.id}`, { d: "added", idea: id });
            picks.clear(); picks.add(id);
            update();
          }, "main"),
          btn("Dismiss", () => { store.set("settings", `learn:${q.id}`, { d: "dismissed" }); update(); }),
        );
        card.append(r);
        b.append(card);
      }
    }
    if (decided.length) b.append(btn(sugAll ? "Hide decided" : `Show ${decided.length} decided`, () => { sugAll = !sugAll; update(); }));
    spane.append(hd, b);
    b.scrollTop = scroll;
  }
  function openSug() { if (sel) { sel = null; pane.classList.remove("open"); } sugOpen = true; update(); }
  function closeSug() { sugOpen = false; spane.classList.remove("open"); update(); }
  const released = () => { dragging = false; if (later) update(); };
  function render() {
    const focus = world.contains(document.activeElement) && document.activeElement.dataset.id;
    const ch = chats();
    world.replaceChildren();
    measuring = false;
    // The card moved last is drawn last, so it sits on top of any card it overlaps (its shadow shows the edge).
    for (const c of S.cards.filter(on).sort((a, b) => (a.t || 0) - (b.t || 0))) {
      const e = el("div", "ig-card" + (sel === c.id ? " sel" : picks.has(c.id) ? " pick" : ""));
      e.tabIndex = 0;
      e.dataset.id = c.id;
      e.setAttribute("role", "button");
      e.style.left = c.x + "px";
      e.style.top = c.y + "px";
      const learn = fromLearn(c), k = parts(c).length, age = daysOld(c);
      e.style.setProperty("--k", learn ? LEARN_COL : COL[c.kind]);
      if (c.kind === "unsorted" && !learn && !PAINT[c.c]) e.classList.add("dark");
      paint(e, c.c);
      e.append(el("b", "", c.title));
      if (k) e.append(el("span", "ig-tag plain", `+ ${k} combined`));
      if (ch[c.id]) e.append(el("span", "ig-tag", "Exploring"));
      const foot = el("div", "ig-cf");
      foot.append(el("span", "", (learn ? "From Learn" : KIND_NAME[c.kind] || c.kind) + (age !== null ? ` · ${age}d` : "")), el("span", "ig-go", "→"));
      e.append(foot);
      world.append(e);
      drag(e, c);
      e.onkeydown = (q) => q.key === "Enter" && q.target === e && open(c.id);
      for (const n of S.notes) if (n.on === c.id) bit(n, e);
      if (focus === c.id) e.focus({ preventScroll: true });
    }
    for (const n of loose()) bit(n, world);
    // Measured in one go after everything is in: measuring as each is added made the page lay itself out once per card.
    for (const e of world.querySelectorAll("[data-id]")) { H[e.dataset.id] = e.offsetHeight; if (e.classList.contains("ig-bit")) WD[e.dataset.id] = e.offsetWidth; }
    measuring = true;
    if (!dragging) unstack();
    for (const g of groupsOn()) {
      const b = box(g), e = el("div", "ig-group"), i = el("input"), q = store.doc().groups[g];
      Object.assign(e.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px" });
      e.dataset.g = g;
      paint(e, q.c);
      i.value = q.name || "";
      i.setAttribute("aria-label", "Group name");
      i.onpointerdown = (x) => x.stopPropagation();
      i.oninput = () => store.set("groups", g, { ...store.doc().groups[g], name: i.value });
      i.onkeydown = (x) => { x.stopPropagation(); if (x.key === "Enter" || x.key === "Escape") i.blur(); };
      i.onblur = () => later && setTimeout(update, 250);
      const dot = btn("", (x) => menu([swatches(q.c, (c) => paintGroup(g, c))], x.clientX, x.clientY));
      dot.setAttribute("aria-label", "Group colour");
      dot.title = "Group colour";
      dot.onpointerdown = (x) => x.stopPropagation();
      e.append(i, dot);
      world.prepend(e);
      dragGroup(e, g);
    }
    const was = {};
    tray.querySelectorAll("details").forEach((d) => (was[d.dataset.w] = d.open));
    tray.replaceChildren();
    for (const [w, l] of [["park", "Parked"], ["gone", "Let go"]]) {
      const cs = S.cards.filter((c) => c.where === w && !c.root), d = el("details", "ig-bin");
      d.dataset.w = w;
      d.open = !!was[w];
      d.append(el("summary", "", `${l} (${cs.length})`));
      for (const c of cs) {
        const r = el("div", "", c.title);
        r.append(btn("Put back", () => act("put back", () => { c.where = "canvas"; put(c); })));
        d.append(r);
      }
      tray.append(d);
    }
    drawStrip();
    drawTools();
    if (v) place();
  }

  /** Cards grew taller with the new look, so ones saved close together overlap. Any card whose top sits on a card above it
   *  in the same column moves down just enough to clear it. Only overlapping cards move; nothing else changes. */
  function unstack() {
    const cs = S.cards.filter(on).sort((a, b) => a.y - b.y || a.x - b.x), moved = [];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      for (let j = 0; j < i; j++) {
        const o = cs[j];
        if (Math.abs(o.x - c.x) < W / 2 && c.y >= o.y && c.y < o.y + hOf(o) + 10) {
          c.y = o.y + hOf(o) + 14;
          moved.push(c);
          j = -1; // look again from the top: the new spot may sit on another card
        }
      }
    }
    if (!moved.length) return;
    for (const c of new Set(moved)) { put(c); const e = node(c.id); if (e) e.style.top = c.y + "px"; }
  }

  /* Text, post-its and stickers. A sticker on an idea is drawn inside its card, so it goes where the card goes. */
  function bit(n, parent) {
    const e = el("div", `ig-bit ${n.kind}` + (picks.has(n.id) ? " pick" : ""), n.text);
    e.dataset.id = n.id;
    e.style.left = n.x + "px";
    e.style.top = n.y + "px";
    if (PAINT[n.c]) e.style.setProperty("--c", PAINT[n.c]);
    else if (n.kind === "sticky") e.style.setProperty("--c", PAINT.yellow);
    parent.append(e);
    if (measuring) { H[n.id] = e.offsetHeight; WD[n.id] = e.offsetWidth; }
    dragBit(e, n);
  }
  function edit(id) {
    const e = node(id), n = S.notes.find((q) => q.id === id);
    if (!e || !n || n.kind === "sticker") return;
    editing = id;
    e.dataset.hint = n.kind === "sticky" ? "Write a note" : "Text";
    e.contentEditable = "true";
    try { e.contentEditable = "plaintext-only"; } catch {}
    e.oninput = () => {
      n.text = e.innerText.replace(/\n$/, "");
      if (last) { last = null; drawTools(); }
      const now = store.doc().notes[id];
      if (now && !now.gone) store.set("notes", id, { ...now, text: n.text });
    };
    e.onkeydown = (k) => { k.stopPropagation(); if (k.key === "Escape") e.blur(); };
    e.onblur = () => {
      e.onblur = e.oninput = e.onkeydown = null;
      e.removeAttribute("contenteditable");
      editing = null;
      H[id] = e.offsetHeight;
      WD[id] = e.offsetWidth;
      if (n.kind === "text" && !n.text.trim()) {
        store.set("notes", id, { gone: true });
        e.remove();
        picks.delete(id);
        drawStrip();
      }
      if (later) setTimeout(update, 250);
    };
    e.focus({ preventScroll: true });
    const s = getSelection();
    s.selectAllChildren(e);
    s.collapseToEnd();
  }
  const overCard = (x, y) => S.cards.filter(on).find((c) => x > c.x && x < c.x + W && y > c.y && y < c.y + hOf(c));
  function drop(kind, x, y) {
    const id = uid("b"), n = { id, kind, text: kind === "sticker" ? stamp : "", c: kind === "sticky" ? "yellow" : null, x: Math.round(x), y: Math.round(y), on: null };
    if (kind === "sticker") {
      const c = overCard(x, y);
      Object.assign(n, c ? { on: c.id, x: Math.round(x - 24 - c.x), y: Math.round(y - 24 - c.y) } : { x: Math.round(x - 24), y: Math.round(y - 24) });
    }
    tool = "select";
    if (sel) { sel = null; pane.classList.remove("open"); }
    picks.clear();
    picks.add(id);
    act(`add ${TOOLS[kind][0].toLowerCase()}`, () => putNote(n));
    if (kind !== "sticker") edit(id);
  }
  const worldAt = (p) => {
    const r = stage.getBoundingClientRect();
    return [(p.clientX - r.left - v.x) / v.z, (p.clientY - r.top - v.y) / v.z];
  };

  function drawTools() {
    tools.replaceChildren();
    for (const [k, [label, icon]] of Object.entries(TOOLS)) {
      const b = btn("", (x) => {
        if (k === "sticker") return pickSticker(x.currentTarget);
        tool = k;
        drawTools();
      }, tool === k ? "on" : "");
      b.innerHTML = icon;
      b.title = label;
      b.setAttribute("aria-label", label);
      b.setAttribute("aria-pressed", String(tool === k));
      tools.append(b);
    }
    const t = btn("Tidy", (x) => { const r = x.currentTarget.getBoundingClientRect(); menu(tidyItems(), r.left, r.top, true); });
    tools.append(el("i"), t);
    if (last) {
      const u = btn("Undo", undo);
      u.title = `Undo ${last.label}`;
      tools.append(u);
    }
    stage.className = `ig-stage t-${tool}`;
  }
  function pickSticker(b) {
    const g = el("div", "ig-stk"), r = b.getBoundingClientRect();
    for (const s of STICKERS) {
      const q = btn(s, () => { shutMenu(); stamp = s; tool = "sticker"; drawTools(); });
      q.setAttribute("aria-label", `Sticker ${s}`);
      g.append(q);
    }
    menu([g], r.left, r.top, true);
  }
  const tidyItems = () => [
    ["Clean up", () => tidy("Clean up")],
    ["Sort by name", () => tidy("Sort by name", (a, b) => a.title.localeCompare(b.title))],
    ["Sort by type", () => tidy("Sort by type", (a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.title.localeCompare(b.title), true)],
    ...(S.cards.some((c) => c.created) ? [["Newest first", () => tidy("Newest first", (a, b) => (a.created || "") < (b.created || "") ? 1 : (a.created || "") > (b.created || "") ? -1 : 0)]] : []),
  ];
  function swatches(now, pick) {
    const r = el("div", "ig-sws");
    for (const c of [null, ...Object.keys(PAINT)]) {
      const b = btn("", () => { shutMenu(); pick(c); }, "ig-sw" + ((now || null) === c ? " on" : ""));
      b.setAttribute("aria-label", c || "No colour");
      b.title = c || "No colour";
      if (c) b.style.setProperty("--c", PAINT[c]);
      r.append(b);
    }
    return r;
  }
  const paintGroup = (g, c) => act("colour", () => set("groups", g, { ...store.doc().groups[g], c }));
  const picked = () => ({ cards: S.cards.filter((c) => picks.has(c.id) && on(c)), notes: S.notes.filter((n) => picks.has(n.id)) });
  function paintPicks(c) {
    const { cards, notes } = picked();
    stopEdit();
    act("colour", () => {
      for (const q of cards) { q.c = c; put(q); }
      for (const q of notes) if (q.kind !== "sticker") putNote({ ...q, c });
    });
  }
  const stopEdit = () => { if (editing) { const e = node(editing); if (e) e.blur(); } };
  function bin(cards, w, label) {
    act(label, () => { for (const c of cards) { c.where = w; c.g = null; put(c); } });
  }
  function scrap(notes) {
    stopEdit();
    act("delete", () => { for (const n of notes) set("notes", n.id, { gone: true }); });
  }
  function groupUp(cards) {
    act("group", () => {
      const g = uid("g");
      set("groups", g, { name: "New group" });
      const x = Math.min(...cards.map((c) => c.x)), y = Math.min(...cards.map((c) => c.y));
      cards.sort((a, b) => a.y - b.y || a.x - b.x);
      for (const c of cards) c.g = g;
      lay(cards, x, y);
      cards.forEach(put);
    });
  }
  function actions() {
    const { cards, notes } = picked(), out = [];
    if (cards.length === 1 && !notes.length) out.push(["Open", () => open(cards[0].id)]);
    if (cards.length > 1) out.push(["Group", () => groupUp(cards)]);
    if (cards.length) out.push(["Park", () => bin(cards, "park", "park")], ["Let go", () => bin(cards, "gone", "let go")]);
    if (notes.length === 1 && !cards.length && notes[0].kind !== "sticker") out.push(["Edit", () => edit(notes[0].id)]);
    if (notes.length) out.push([cards.length ? "Delete notes" : "Delete", () => scrap(notes)]);
    return out;
  }
  function drawStrip() {
    strip.replaceChildren();
    const { cards, notes } = picked(), n = cards.length + notes.length;
    strip.style.display = n ? "" : "none";
    root.classList.toggle("ig-open", !!sel);
    if (!n) return;
    if (n > 1) strip.append(el("span", "", `${n} selected`));
    const tint = [...cards, ...notes.filter((q) => q.kind !== "sticker")];
    if (tint.length) strip.append(swatches(tint.every((q) => (q.c || null) === (tint[0].c || null)) ? tint[0].c : undefined, paintPicks));
    // With an idea open, its panel has the actions; the strip only colours it.
    if (!sel) for (const [l, f] of actions()) strip.append(btn(l, f));
  }

  /** A small menu at a point; `up` puts it above the point. */
  function menu(items, x, y, up) {
    shutMenu();
    const m = (shown = el("div", "ig-menu")), r = root.getBoundingClientRect();
    m.setAttribute("role", "menu");
    for (const q of items) {
      if (!Array.isArray(q)) { m.append(q); continue; }
      m.append(btn(q[0], () => { shutMenu(); q[1](); }));
    }
    root.append(m);
    m.style.left = Math.max(6, Math.min(x - r.left, r.width - m.offsetWidth - 6)) + "px";
    m.style.top = Math.max(6, Math.min(up ? y - r.top - m.offsetHeight - 10 : y - r.top, r.height - m.offsetHeight - 6)) + "px";
    const b = m.querySelector("button");
    if (b) b.focus({ preventScroll: true });
  }
  const shutMenu = () => {
    if (!shown) return;
    const held = shown.contains(document.activeElement);
    shown.remove();
    shown = null;
    if (held) stage.focus({ preventScroll: true });
  };
  const away = (p) => { if (shown && !shown.contains(p.target)) shutMenu(); };
  root.addEventListener("pointerdown", away, true);
  stage.oncontextmenu = (p) => {
    if (editing || !v) return;
    p.preventDefault();
    const it = p.target.closest(".ig-bit,.ig-card"), g = p.target.closest(".ig-group");
    if (it) {
      const id = it.dataset.id;
      if (!picks.has(id)) { picks.clear(); picks.add(id); }
      if (sel) { sel = null; pane.classList.remove("open"); }
      update();
      const { cards, notes } = picked(), one = [...cards, ...notes.filter((q) => q.kind !== "sticker")];
      return menu([...actions(), ...(one.length ? [swatches(one.length === 1 ? one[0].c : undefined, paintPicks)] : [])], p.clientX, p.clientY);
    }
    if (g) return menu([swatches(store.doc().groups[g.dataset.g].c, (c) => paintGroup(g.dataset.g, c)), ["Ungroup", () => act("ungroup", () => { for (const c of mem(g.dataset.g)) { c.g = null; put(c); } })]], p.clientX, p.clientY);
    const [x, y] = worldAt(p);
    menu([["New post-it here", () => drop("sticky", x, y)], ["New text here", () => drop("text", x, y)], ...tidyItems(), ["See all", () => fit()], ...(last ? [[`Undo ${last.label}`, undo]] : [])], p.clientX, p.clientY);
  };

  /* Tidying. */
  const snap = (n) => Math.round(n / GRID) * GRID;
  const hits = (a, b) => a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + GAP - 4 && b.y < a.y + a.h + GAP - 4;
  const bound = (m) => {
    const x = Math.min(...m.map((c) => c.x)) - 18, y = Math.min(...m.map((c) => c.y)) - 46;
    return { x, y, w: Math.max(...m.map((c) => c.x + W)) + 18 - x, h: Math.max(...m.map((c) => c.y + hOf(c))) + 18 - y };
  };
  /** Puts cards in even columns from (x, y). */
  function lay(cards, x, y) {
    const cols = Math.min(3, Math.ceil(Math.sqrt(cards.length))), at = Array(cols).fill(y);
    cards.forEach((c, k) => {
      const i = k % cols;
      c.x = x + i * COLW;
      c.y = at[i];
      at[i] += Math.ceil((hOf(c) + 14) / GRID) * GRID;
    });
  }
  /** Without `by`: each idea and group goes to the nearest free place on the grid. With it: everything in order, in rows. */
  function tidy(label, by, rows) {
    act(label.toLowerCase(), () => {
      const cards = S.cards.filter(on), groups = groupsOn(), free = cards.filter((c) => !groupOf(c));
      if (!cards.length) return;
      const taken = loose().filter((n) => n.kind !== "sticker").map(rect);
      const ok = (r) => !taken.some((t) => hits(r, t));
      const read2 = (a, b) => a.y - b.y || a.x - b.x;
      if (!by) {
        const spots = [];
        for (let i = -10; i <= 10; i++) for (let j = -60; j <= 60; j++) spots.push([i * COLW, j * GRID * 2]);
        spots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
        const seat = (r, ax, ay) => {
          const x = Math.round(r.x / COLW) * COLW, y = Math.round(r.y / (GRID * 2)) * GRID * 2;
          const s = spots.find(([i, j]) => ok({ x: x + i - ax, y: y + j - ay, w: r.w, h: r.h })) || [0, Math.max(...taken.map((t) => t.y + t.h)) + 60 - y];
          taken.push({ x: x + s[0] - ax, y: y + s[1] - ay, w: r.w, h: r.h });
          return [x + s[0], y + s[1]];
        };
        for (const g of groups.sort((a, b) => read2(box(a), box(b)))) {
          const m = mem(g).sort(read2), x = Math.min(...m.map((c) => c.x)), y = Math.min(...m.map((c) => c.y));
          lay(m, x, y);
          const b = bound(m);
          lay(m, ...seat({ x, y, w: b.w, h: b.h }, 18, 46));
        }
        for (const c of free.sort(read2)) [c.x, c.y] = seat(rect(c), 0, 0);
      } else {
        const cols = Math.max(3, Math.min(8, Math.round(Math.sqrt(cards.length * 1.5))));
        const X = Math.round(Math.min(...cards.map((c) => c.x)) / COLW) * COLW;
        let y = snap(Math.min(...cards.map((c) => c.y))), i = 0, tall = 0, kind = null;
        const down = (more = 0) => { y += Math.ceil(((tall || 40) + GAP + more) / GRID) * GRID; i = 0; tall = 0; };
        for (const c of free.sort(by)) {
          if (rows && kind !== null && c.kind !== kind && i) down(GRID * 2);
          kind = c.kind;
          for (let guard = 0; guard < 3000; guard++) {
            if (i >= cols) down();
            const r = { x: X + i++ * COLW, y, w: W, h: hOf(c) };
            if (!ok(r)) continue;
            c.x = r.x;
            c.y = r.y;
            tall = Math.max(tall, r.h);
            taken.push(r);
            break;
          }
        }
        if (i) down(GRID * 2);
        for (const g of groups) {
          const m = mem(g).sort(by);
          for (let guard = 0; guard < 3000; guard++) {
            lay(m, X + i * COLW, y + 46);
            const b = bound(m), wide = Math.ceil((b.w + 4) / COLW);
            if (i && i + wide > cols) { down(); continue; }
            if (!ok(b)) { i++; if (i >= cols) down(); continue; }
            i += wide;
            tall = Math.max(tall, b.h);
            taken.push(b);
            break;
          }
        }
      }
      cards.forEach(put);
    });
    if (by) fit();
  }

  const overBin = (x, y) => [...tray.querySelectorAll(".ig-bin:not(.plain)")].find((b) => { const r = b.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
  const target = (c) => { const cx = c.x + W / 2, cy = c.y + hOf(c) / 2; return S.cards.find((q) => q !== c && on(q) && cx > q.x && cx < q.x + W && cy > q.y && cy < q.y + hOf(q)); };
  const clear = () => root.querySelectorAll(".over").forEach((q) => q.classList.remove("over"));
  const moveEl = (q) => { const e = node(q.id); if (e) { e.style.left = q.x + "px"; e.style.top = q.y + "px"; } };
  /** Follows one press on `e`. `move(dx, dy, event)` in board units, then `end(moved, event)`. */
  function press(e, p, move, end) {
    p.stopPropagation();
    // No text selection or native drag while moving things (Safari and Workrooms on the Mac highlight it otherwise).
    if (!e.isContentEditable) p.preventDefault();
    try { getSelection().removeAllRanges(); } catch {}
    stage.focus({ preventScroll: true });
    e.setPointerCapture(p.pointerId);
    dragging = true;
    let moved = false;
    e.onpointermove = (m) => {
      const dx = m.clientX - p.clientX, dy = m.clientY - p.clientY;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      move(dx / v.z, dy / v.z, m);
    };
    e.onpointerup = e.onpointercancel = (u) => {
      e.onpointermove = e.onpointerup = e.onpointercancel = null;
      clear();
      dragging = false;
      if (u.type === "pointercancel") return update();
      end(moved, u);
    };
  }
  const skip = (p) => p.button || p.ctrlKey || dragging;
  function toggle(id) {
    if (sel) { picks.add(sel); sel = null; pane.classList.remove("open"); }
    if (picks.has(id)) picks.delete(id);
    else picks.add(id);
    update();
  }
  /** Moves everything selected together. Nothing joins or leaves a group this way. */
  function pressMany(e, p, id) {
    const { cards, notes } = picked(), all = [...cards, ...notes.filter((n) => !n.on)].map((q) => [q, q.x, q.y]);
    press(e, p, (dx, dy, m) => {
      for (const [q, x, y] of all) { q.x = x + dx; q.y = y + dy; moveEl(q); }
      const b = overBin(m.clientX, m.clientY);
      clear();
      if (b && cards.length) b.classList.add("over");
    }, (moved, u) => {
      if (!moved) { picks.clear(); return S.cards.some((c) => c.id === id) ? open(id) : (picks.add(id), update()); }
      const b = overBin(u.clientX, u.clientY);
      act("move", () => {
        if (b && cards.length) {
          for (const [q, x, y] of all) { q.x = x; q.y = y; }
          for (const c of cards) { c.where = b.dataset.w; c.g = null; put(c); }
          return;
        }
        if (!all.length) return;
        // One shift for all of them, so they keep their places among themselves.
        const [q0] = all[0], sx = snap(q0.x) - q0.x, sy = snap(q0.y) - q0.y;
        for (const [q] of all) { q.x = Math.round(q.x + sx); q.y = Math.round(q.y + sy); S.cards.includes(q) ? put(q) : putNote(q); }
      });
    });
  }
  function drag(e, c) {
    e.onpointerdown = (p) => {
      if (skip(p)) return;
      if (picks.has(c.id) && picks.size > 1 && !p.shiftKey) return pressMany(e, p, c.id);
      const x0 = c.x, y0 = c.y;
      press(e, p, (dx, dy, m) => {
        e.classList.add("drag");
        c.x = x0 + dx;
        c.y = y0 + dy;
        moveEl(c);
        const b = overBin(m.clientX, m.clientY), t = !b && target(c);
        clear();
        if (b) b.classList.add("over");
        else if (t) node(t.id).classList.add("over");
      }, (moved, u) => {
        if (!moved) return p.shiftKey ? toggle(c.id) : open(c.id);
        act("move", () => {
          const b = overBin(u.clientX, u.clientY);
          if (b) {
            Object.assign(c, { where: b.dataset.w, g: null, x: x0, y: y0 });
            if (sel === c.id) { sel = null; pane.classList.remove("open"); }
          } else {
            const t = target(c);
            if (t) {
              if (!t.g || !store.doc().groups[t.g]) {
                t.g = uid("g");
                set("groups", t.g, { name: "New group" });
                put(t);
              }
              c.g = t.g;
              c.x = t.x;
              c.y = t.y + hOf(t) + 14;
              let guard = 0, q;
              while ((q = mem(c.g).find((z) => z !== c && Math.abs(z.x - c.x) < W && c.y < z.y + hOf(z) + 8 && c.y + hOf(c) > z.y - 8)) && guard++ < 40) c.y = q.y + hOf(q) + 14;
            } else {
              c.x = snap(c.x);
              c.y = snap(c.y);
              if (c.g) {
                const r = mem(c.g).filter((q) => q !== c);
                if (!r.some((q) => Math.abs(q.x - c.x) < W + 60 && Math.abs(q.y - c.y) < Math.max(hOf(q), hOf(c)) + 60)) c.g = null;
              }
            }
          }
          put(c);
        });
      });
    };
  }
  function dragBit(e, n) {
    e.onpointerdown = (p) => {
      if (editing === n.id) return p.stopPropagation();
      if (skip(p)) return;
      if (picks.has(n.id) && picks.size > 1 && !p.shiftKey) return pressMany(e, p, n.id);
      const x0 = n.x, y0 = n.y;
      press(e, p, (dx, dy) => {
        e.classList.add("drag");
        n.x = x0 + dx;
        n.y = y0 + dy;
        moveEl(n);
      }, (moved) => {
        if (!moved) {
          if (p.shiftKey) return toggle(n.id);
          if (picks.has(n.id) && !sel) return n.kind === "sticker" ? undefined : edit(n.id);
          if (sel) { sel = null; pane.classList.remove("open"); }
          picks.clear();
          picks.add(n.id);
          return update();
        }
        act("move", () => {
          const from = n.on && S.cards.find((c) => c.id === n.on);
          if (from) { n.x += from.x; n.y += from.y; }
          n.on = null;
          const c = n.kind === "sticker" && overCard(n.x + WD[n.id] / 2, n.y + H[n.id] / 2);
          if (c) { n.on = c.id; n.x -= c.x; n.y -= c.y; }
          n.x = n.kind === "sticker" ? Math.round(n.x) : snap(n.x);
          n.y = n.kind === "sticker" ? Math.round(n.y) : snap(n.y);
          putNote(n);
        });
      });
    };
  }
  function dragGroup(e, g) {
    e.onpointerdown = (p) => {
      if (skip(p)) return;
      const m = mem(g).map((c) => [c, c.x, c.y]);
      press(e, p, (dx, dy) => {
        for (const [c, x, y] of m) { c.x = x + dx; c.y = y + dy; moveEl(c); }
        const b = box(g);
        e.style.left = b.x + "px";
        e.style.top = b.y + "px";
      }, (moved) => {
        if (!moved) return busy ? update() : shut();
        act("move", () => {
          const [c0] = m[0], sx = snap(c0.x) - c0.x, sy = snap(c0.y) - c0.y;
          for (const [c] of m) { c.x = Math.round(c.x + sx); c.y = Math.round(c.y + sy); put(c); }
        });
      });
    };
  }
  // With a text, post-it or sticker tool, a press anywhere on the board places one, even over an idea.
  const placing = (p) => {
    if (!["text", "sticky", "sticker"].includes(tool) || p.button || p.ctrlKey || !v) return;
    if (editing) stopEdit();
    p.stopPropagation();
    stage.setPointerCapture(p.pointerId);
    stage.onpointermove = null;
    // On the way up: the press itself moves the focus, which would end the typing at once.
    stage.onpointerup = stage.onpointercancel = (u) => {
      stage.onpointerup = stage.onpointercancel = null;
      if (u.type === "pointerup") drop(tool, ...worldAt(u));
    };
  };
  stage.addEventListener("pointerdown", placing, true);
  stage.onpointerdown = (p) => {
    if (p.button > 1 || p.ctrlKey || !v || dragging) return;
    if (p.button === 1) p.preventDefault();
    stopEdit();
    stage.focus({ preventScroll: true });
    stage.setPointerCapture(p.pointerId);
    const pan = tool === "hand" || p.button === 1 || p.pointerType === "touch";
    const r = root.getBoundingClientRect(), x0 = v.x, y0 = v.y;
    let moved = false, m = null;
    if (!pan) dragging = true;
    else stage.classList.add("pan");
    stage.onpointermove = (q) => {
      const dx = q.clientX - p.clientX, dy = q.clientY - p.clientY;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      if (pan) { v.x = x0 + dx; v.y = y0 + dy; return place(); }
      if (!m) root.append((m = el("div", "ig-marq")));
      Object.assign(m.style, { left: Math.min(p.clientX, q.clientX) - r.left + "px", top: Math.min(p.clientY, q.clientY) - r.top + "px", width: Math.abs(dx) + "px", height: Math.abs(dy) + "px" });
    };
    stage.onpointerup = stage.onpointercancel = (u) => {
      stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
      stage.classList.remove("pan");
      if (m) m.remove();
      if (pan) saveView();
      else dragging = false;
      if (u.type !== "pointerup") return update();
      // A click on the empty canvas, not a drag, deselects.
      if (!moved) return busy ? update() : shut();
      if (pan) return released();
      const [ax, ay] = worldAt(p), [bx, by] = worldAt(u), a = { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(ax - bx), h: Math.abs(ay - by) };
      const inside = (q) => { const z = rect(q); return z.x < a.x + a.w && a.x < z.x + z.w && z.y < a.y + a.h && a.y < z.y + z.h; };
      if (!p.shiftKey) picks.clear();
      for (const q of [...S.cards.filter(on), ...loose()]) if (inside(q)) picks.add(q.id);
      if (busy) return update();
      sel = null;
      pane.classList.remove("open");
      update();
    };
  };
  function zoom(f, x, y) {
    if (!v) return;
    const z = Math.min(2.2, Math.max(0.25, v.z * f));
    v.x = x - ((x - v.x) * z) / v.z;
    v.y = y - ((y - v.y) * z) / v.z;
    v.z = z;
    place();
    saveView();
  }
  const zoomMid = (f) => zoom(f, stage.clientWidth / 2, stage.clientHeight / 2);
  const wheel = (w) => {
    w.preventDefault();
    if (!v) return;
    const r = stage.getBoundingClientRect(), k = w.deltaMode === 1 ? 16 : 1;
    if (w.ctrlKey || w.metaKey) return zoom(Math.exp(-Math.max(-60, Math.min(60, w.deltaY * k)) * 0.006), w.clientX - r.left, w.clientY - r.top);
    if (dragging) return;
    v.x -= w.deltaX * k;
    v.y -= w.deltaY * k;
    place();
    saveView();
  };
  // A trackpad pinch arrives as gesture events in Workrooms on a Mac.
  let pinch = 1;
  const gesture = (g) => {
    g.preventDefault();
    if (g.type === "gesturechange") {
      const r = stage.getBoundingClientRect();
      zoom(g.scale / pinch, g.clientX - r.left, g.clientY - r.top);
    }
    pinch = g.type === "gesturechange" ? g.scale : 1;
  };
  stage.addEventListener("wheel", wheel, { passive: false });
  stage.addEventListener("gesturestart", gesture);
  stage.addEventListener("gesturechange", gesture);
  function fit() {
    const c = [...S.cards.filter(on), ...loose()].map(rect), w = stage.clientWidth || 1000, t = stage.clientHeight || 700;
    if (!c.length) { v = { x: 0, y: 0, z: 1 }; return place(); }
    const x = Math.min(...c.map((q) => q.x)), y = Math.min(...c.map((q) => q.y)), X = Math.max(...c.map((q) => q.x + q.w)), Y = Math.max(...c.map((q) => q.y + q.h));
    const z = Math.max(0.25, Math.min(1.1, (w - 60) / (X - x), (t - 180) / (Y - y)));
    v = { z, x: (w - (X - x) * z) / 2 - x * z, y: 70 + (t - 180 - (Y - y) * z) / 2 - y * z };
    place();
    saveView();
  }
  function open(id) { sel = id; err = ""; sugOpen = false; picks.clear(); picks.add(id); update(); }
  function shut() { sel = null; picks.clear(); pane.classList.remove("open"); update(); }
  function panel() {
    const c = S.cards.find((q) => q.id === sel);
    if (!c) return;
    const keep = pane.querySelector(".ig-body"), scroll = keep && pane.dataset.id === c.id ? keep.scrollTop : 0;
    const inPane = pane.contains(document.activeElement) ? document.activeElement.textContent : null;
    pane.dataset.id = c.id;
    pane.classList.add("open");
    pane.replaceChildren();
    const hd = el("header"), b = el("div", "ig-body"), f = el("div", "ig-foot"), x = btn("✕", shut);
    x.setAttribute("aria-label", "Close");
    hd.append(el("h2", "", c.title), x);
    b.append(el("div", "ig-lab", c.own ? "Your words, added on the board" : "On the card, as filed"), el("div", "ig-words", c.words || "Only the title so far."));
    const more = parts(c);
    for (const q of more) {
      const r = el("div", "ig-row");
      r.append(btn("Split back out", () => act("split", () => {
        // Anything that came in through it stays with this idea.
        for (const z of S.cards) if (z.into === q.id) { z.into = c.id; put(z); }
        Object.assign(q, { into: null, where: "canvas", g: null, x: c.x + W + 40, y: c.y + 20 });
        put(q);
      })));
      b.append(el("div", "ig-lab", `Combined in: ${q.title}`), el("div", "ig-words", q.words || "Only the title."), r);
    }
    const g = groupOf(c);
    if (g) {
      b.append(el("div", "ig-lab", "Grouped with"));
      for (const q of mem(g).filter((z) => z !== c)) {
        const r = el("div", "ig-row");
        r.append(btn(q.title, () => open(q.id)), btn("Combine into this", () => act("combine", () => { q.into = c.id; q.g = null; put(q); })));
        b.append(r);
      }
    }
    const r = el("div", "ig-row");
    const off = (w, label) => () => { bin([c], w, label); shut(); };
    r.append(btn("Park it", off("park", "park")), btn("Let it go", off("gone", "let go")));
    if (g) r.append(btn("Take out of group", () => act("take out", () => { c.x = box(g).x + box(g).w + 30; c.g = null; put(c); })));
    b.append(r);
    let chat = chats()[c.id];
    if (chat && !api.exists(chat)) chat = undefined;
    const go = btn(busy ? "Opening…" : chat ? "Open its chat" : "Explore this idea", async () => {
      if (busy) return;
      busy = true;
      err = "";
      panel();
      try {
        await api.explore(c, more, chat, (id) => store.set("chats", c.id, { chat: id }));
      } catch (e) {
        err = `Couldn't open the chat. ${(e && e.message) || e}`;
      }
      busy = false;
      update();
    }, "main");
    go.disabled = busy;
    f.append(go);
    if (err) f.append(el("p", "ig-err", err));
    pane.append(hd, b, f);
    b.scrollTop = scroll;
    if (inPane) { const again = [...pane.querySelectorAll("button")].find((q) => q.textContent === inPane); if (again) again.focus(); }
  }
  const keys = (k) => {
    const t = k.target;
    if (t.matches && t.matches("input,textarea,[contenteditable]")) { if (k.key === "Escape" && sel) { k.stopPropagation(); shut(); } return; }
    const done = () => { k.stopPropagation(); k.preventDefault(); };
    if (k.key === "Escape") {
      if (shown) { done(); shutMenu(); }
      else if (tool !== "select") { done(); tool = "select"; drawTools(); }
      else if (sel || picks.size) { done(); shut(); }
    } else if ((k.key === "Backspace" || k.key === "Delete") && (stage.contains(t) || t === root || t === document.body)) {
      // Ideas go to "Let go" (the Content OS card stays); notes, text and stickers are deleted. Both undo.
      const { cards, notes } = picked();
      if (!cards.length && !notes.length) return;
      done();
      stopEdit();
      if (sel) { sel = null; pane.classList.remove("open"); }
      act(cards.length ? "let go" : "delete", () => {
        for (const c of cards) { c.where = "gone"; c.g = null; put(c); }
        for (const n of notes) set("notes", n.id, { gone: true });
      });
      stage.focus({ preventScroll: true });
    } else if ((k.metaKey || k.ctrlKey) && !k.shiftKey && k.key.toLowerCase() === "z" && last) { done(); undo(); }
  };
  root.addEventListener("keydown", keys);
  // When a click leaves nothing focused, keys go to the page: still take ⌘Z and Backspace while the board is on screen.
  const pageKeys = (k) => { if ((document.activeElement === document.body || !document.activeElement) && root.isConnected && root.offsetParent !== null) keys(k); };
  window.addEventListener("keydown", pageKeys);
  update();
  return {
    update,
    dispose() {
      stopEdit();
      gone = true;
      saveView();
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("gesturestart", gesture);
      stage.removeEventListener("gesturechange", gesture);
      root.removeEventListener("keydown", keys);
      window.removeEventListener("keydown", pageKeys);
      root.removeEventListener("pointerdown", away, true);
      root.replaceChildren();
    },
  };
}

// Geist (latin, variable weight), SIL Open Font License 1.1, Copyright 2024 The Geist Project Authors (github.com/vercel/geist-font).
const GEIST = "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";

