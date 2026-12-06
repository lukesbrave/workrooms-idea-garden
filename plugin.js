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
const W = 210;
const GRID = 13, COLW = 234, GAP = 20;
const KEY = "bravebrand.idea-garden.layout.1"; // version 1: this device only
const KEY2 = "bravebrand.idea-garden.layout.2";
const COL = { opinion: "#e4572e", "proof / demo": "#2b7fc3", "utility how-to": "#3c9d6b", unsorted: "#9aa8b8" };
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
.ig{position:relative;width:100%;height:100%;min-height:70vh;overflow:hidden;color:var(--text-standard);background:var(--surface-base);font-size:14px;line-height:1.45}
.ig *{box-sizing:border-box}
.ig-stage{position:absolute;inset:0;touch-action:none;cursor:grab;background-image:radial-gradient(color-mix(in srgb,currentColor 18%,transparent) 1px,transparent 1px);background-size:26px 26px}
.ig-stage.pan{cursor:grabbing}.ig-world{position:absolute;left:0;top:0;transform-origin:0 0}
.ig-card{position:absolute;width:${W}px;background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 12%,transparent);border-radius:12px;padding:12px 14px 11px;cursor:grab;user-select:none;touch-action:none}
.ig-card.drag{z-index:50;cursor:grabbing}.ig-card.over,.ig-bin.over{outline:3px solid #ffd84d}.ig-card.over::after{content:"Drop to group";position:absolute;left:50%;top:-12px;transform:translateX(-50%);background:#ffd84d;color:#222;font:600 11px/1 system-ui;padding:4px 8px;border-radius:999px;white-space:nowrap;pointer-events:none}.ig-card.sel{outline:2px solid currentColor}
.ig-card b{display:block;line-height:1.3}.ig-card small{display:block;margin-top:6px;font-size:12px;color:var(--text-subtle)}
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
.ig-card.pick,.ig-bit.pick{outline:2px solid #4b9bff}.ig-card.paint{background:color-mix(in srgb,var(--c) 26%,var(--surface-panel));border-color:var(--c)}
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
  ].join("\n");

/** Who Explore opens with: the agent in the layout's settings, else Simon. */
export const agentOf = (doc) => {
  const a = ((doc.settings || {}).explore || {}).agent;
  return /^[0-9a-f]{64}$/.test(a || "") ? a : AGENT;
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
const PARTS = ["pos", "groups", "chats", "pending", "notes", "settings"];
export const emptyDoc = () => ({ v: 3, pos: {}, groups: {}, chats: {}, pending: {}, notes: {}, settings: {} });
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

export function apply(ctx) {
  const React = ctx.react;
  const h = React.createElement;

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
        explore: (card, more, existing, created) => explore(live.current, card, more, existing, created, agentOf(s.doc())),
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
  async function explore(snap, card, more, existing, created, agent) {
    if (snap.status !== "ready") throw new Error("Workrooms isn't connected yet.");
    if (existing) {
      await go(snap, existing);
      return existing;
    }
    const id = crypto.randomUUID();
    const s = snap.session;
    const canvas = canvasFor(card, more);
    const { ready } = s.channelWrites.start(id, `💡 ${card.title}`.slice(0, 110), [agent], undefined, true, { canvas, apply: () => s.canvas.save(id, canvas, undefined) });
    await ready;
    created(id);
    // Send only once the chat really exists, so a failure never leaves a stray message.
    s.messages.send(id, `I want to explore this idea: ${card.title}. It's in this chat's Canvas. Interview me, one question at a time.`, [agent]);
    await go(snap, id);
    return id;
  }

  ctx.pages.register({ id: "garden", title: "Idea garden", primary: true, layout: "workspace", component: Garden, icon: ICON });
}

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
    const x0 = Math.min(...placed.map((q) => q.x)), y0 = Math.min(...placed.map((q) => q.y)) - 170;
    const n = {}, o = { opinion: [0, 0], "proof / demo": [860, 40], "utility how-to": [0, 480], unsorted: [860, 330] };
    for (const s of seeds) {
      if (doc.pos[s.id]) continue;
      const kind = COL[s.kind] ? s.kind : "unsorted";
      let x, y;
      if (fresh) {
        const k = (n[kind] = (n[kind] ?? -1) + 1), [ox, oy] = o[kind], cols = kind === "utility how-to" ? 2 : 3;
        x = ox + (k % cols) * 245 + ((k * 37) % 22);
        y = oy + Math.floor(k / cols) * 150 + ((k * 53) % 26);
      } else {
        const all = [...seeds.map((q) => doc.pos[q.id]).filter(Boolean), ...bits];
        let k = 0;
        do { x = x0 + (k % 6) * 245; y = y0 - Math.floor(k / 6) * 150; k++; } while (k < 300 && all.some((q) => Math.abs(q.x - x) < W + 10 && Math.abs(q.y - y) < 120));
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
    for (const c of S.cards.filter(on)) {
      const e = el("div", "ig-card" + (sel === c.id ? " sel" : picks.has(c.id) ? " pick" : ""));
      e.tabIndex = 0;
      e.dataset.id = c.id;
      e.setAttribute("role", "button");
      e.style.left = c.x + "px";
      e.style.top = c.y + "px";
      paint(e, c.c);
      const s = el("small"), d = el("span", "ig-dot"), k = parts(c).length;
      d.style.background = COL[c.kind];
      s.append(d, c.kind);
      e.append(el("b", "", c.title), s);
      if (k) e.append(el("span", "ig-tag plain", `+ ${k} combined`));
      if (ch[c.id]) e.append(el("span", "ig-tag", "Exploring"));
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
