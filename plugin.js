// Idea garden: Luke's video ideas on a free canvas inside Workrooms.
// Cards come from the Canvas (JSON) of one private channel, written by Simon from the Content OS.
// Where cards sit, groups, Parked/Let go, combined ideas and started chats live in the Canvas of a second private channel,
// which the board itself writes, so every device shows the same board. A copy is kept on the device. Only the view (pan
// and zoom) is this device's own. Nothing here changes a Content OS card.
// "Add" posts the idea in the Idea garden chat, where Simon files it word for word.
// "Explore this idea" starts a Solo chat with Simon: the idea goes in its Canvas, and a first message wakes the agent.

export const inject = ["react", "pages", "relay", "navigation"];

const BOARD = "15621d03-a4b1-4409-8ced-b8abc1e125d3";
const LAYOUT = "73e784e1-45f9-4a52-ba64-0f1395914ca1";
const GARDEN = "47d7d8fa-d5f9-4978-831a-c89db8673735";
const POLL_MS = 20000;
const AGENT = "3b6b757e0baac9dfd36139e318c060869a121444d4852fce55faa17bcb1940ec";
const W = 210;
const KEY = "bravebrand.idea-garden.layout.1"; // version 1: this device only
const KEY2 = "bravebrand.idea-garden.layout.2";
const COL = { opinion: "#e4572e", "proof / demo": "#2b7fc3", "utility how-to": "#3c9d6b", unsorted: "#9aa8b8" };

const CSS = `
.ig{position:relative;width:100%;height:100%;min-height:70vh;overflow:hidden;color:var(--text-standard);background:var(--surface-base);font-size:14px;line-height:1.45}
.ig *{box-sizing:border-box}
.ig-stage{position:absolute;inset:0;touch-action:none;cursor:grab;background-image:radial-gradient(color-mix(in srgb,currentColor 18%,transparent) 1px,transparent 1px);background-size:26px 26px}
.ig-stage.pan{cursor:grabbing}.ig-world{position:absolute;left:0;top:0;transform-origin:0 0}
.ig-card{position:absolute;width:${W}px;background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 12%,transparent);border-radius:12px;padding:12px 14px 11px;cursor:grab;user-select:none;touch-action:none}
.ig-card.drag{z-index:50;cursor:grabbing}.ig-card.over,.ig-bin.over{outline:3px solid #ffd84d}.ig-card.sel{outline:2px solid currentColor}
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
    "- Research only when he asks, or when a claim needs checking. Say plainly what a source does and does not support.",
    "- Never invent a story, statistic or belief, and never write \"Luke thinks\" about your own idea. Keep his words exactly.",
    "- If the idea does not hold up, say so: he reshapes it or sends it back to the garden.",
    "- When he says it is ready: draft the brief for his yes before anything moves. The card stays in the vault until then.",
  ].join("\n");

export function parseCards(text) {
  const raw = JSON.parse(String(text).replace(/^\s*```(?:json)?\s*/, "").replace(/\s*```\s*$/, ""));
  if (!raw || !Array.isArray(raw.cards)) throw new Error("The board data has no cards in it.");
  return raw.cards.filter((c) => c && typeof c.id === "string" && typeof c.title === "string");
}

/* The shared layout: four maps of entries, each entry stamped with when it changed (`t`). */
const PARTS = ["pos", "groups", "chats", "pending"];
export const emptyDoc = () => ({ v: 2, pos: {}, groups: {}, chats: {}, pending: {} });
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
  if (!isObj(d) || d.v !== 2) throw new Error("The saved board is in a form this version doesn't know. Update the plugin.");
  return merge(emptyDoc(), d);
};
const squash = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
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
  let remote = "", cards = null, cardsRev = "", status = "", closed = false, pushing = false, again = false, timer, retry = 2000, loaded = false, pulling = null;
  const self = {
    doc: () => doc,
    cards: () => cards,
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
  const keep = () => { write(key, doc); schedule(1500); };
  function schedule(ms) {
    if (closed || !loaded) return;
    clearTimeout(timer);
    timer = setTimeout(push, ms);
  }
  const say = (s) => { if (status !== s) { status = s; if (!closed) changed(); } };
  async function pullOnce() {
    try {
      const [c, l] = await Promise.all([session.canvas.read(BOARD), session.canvas.read(LAYOUT)]);
      if (closed) return;
      if (l) {
        const merged = merge(doc, parseDoc(l.content));
        remote = stable(parseDoc(l.content));
        doc = merged;
      }
      loaded = true;
      if (!c) throw new Error("The board has no ideas in it yet.");
      if (c.id !== cardsRev) { cards = parseCards(c.content); cardsRev = c.id; }
      for (const [id, p] of Object.entries(doc.pending)) if (!p.done && cards.some((q) => squash(q.words).includes(squash(p.text)) || squash(q.title) === squash(p.text))) self.set("pending", id, { ...p, done: true });
      write(key, doc);
      if (stable(doc) !== remote) schedule(1500);
      status = status.startsWith("Couldn't load") ? "" : status;
      changed();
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
      const body = stable(doc);
      if (!head || stable(parseDoc(head.content)) !== body) await session.canvas.save(LAYOUT, body, head ? head.id : undefined);
      remote = body;
      retry = 2000;
      write(key, doc);
      say("");
    } catch (e) {
      // A conflict or a hiccup: what changed is kept on this device and tried again.
      if (retry > 4000) say(`Not synced yet. ${(e && e.message) || e}`);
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
        explore: (card, more, existing, created) => explore(live.current, card, more, existing, created),
        add: (text) => add(live.current, text),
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

  /** Posts a new idea in the garden chat, as written, and waits until the relay has it. */
  async function add(snap, text) {
    if (snap.status !== "ready") throw new Error("Workrooms isn't connected yet.");
    const op = snap.session.messages.send(GARDEN, text, [AGENT]);
    await snap.session.channelWrites.delivered(op);
  }

  function go(snap, id) {
    return ctx.navigation.open({ version: 1, kind: "conversation", scope: { communityOrigin: snap.origin, viewer: snap.viewer }, channelId: id });
  }

  /** Opens the idea's chat, or starts it: create with the agent as a member, Canvas, first message, then open. */
  async function explore(snap, card, more, existing, created) {
    if (snap.status !== "ready") throw new Error("Workrooms isn't connected yet.");
    if (existing) {
      await go(snap, existing);
      return existing;
    }
    const id = crypto.randomUUID();
    const s = snap.session;
    const canvas = canvasFor(card, more);
    const { ready } = s.channelWrites.start(id, `💡 ${card.title}`.slice(0, 110), [AGENT], undefined, true, { canvas, apply: () => s.canvas.save(id, canvas, undefined) });
    await ready;
    created(id);
    // Send only once the chat really exists, so a failure never leaves a stray message.
    s.messages.send(id, `I want to explore this idea: ${card.title}. It's in this chat's Canvas. Interview me, one question at a time.`, [AGENT]);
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
  if (!v || !(v.z > 0) || !Number.isFinite(v.x) || !Number.isFinite(v.y)) v = null;
  const S = { cards: [] };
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
  root.replaceChildren();
  const stage = el("div", "ig-stage"), world = el("div", "ig-world"), top = el("div", "ig-top"), bar = el("div", "ig-bar"), tray = el("div", "ig-tray"), pane = el("aside", "ig-panel");
  stage.append(world);
  pane.setAttribute("aria-label", "Idea");
  root.append(stage, top, bar, tray, pane);

  const form = el("form", "ig-add"), input = el("input"), addBtn = el("button", "main", "Add");
  input.placeholder = "Drop an idea…";
  input.setAttribute("aria-label", "New idea");
  addBtn.type = "submit";
  form.append(input, addBtn);
  const addErr = el("span", "ig-err");
  top.append(form, addErr);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || addBtn.disabled) return;
    addBtn.disabled = true;
    addErr.textContent = "";
    try {
      await api.add(text);
      if (input.value.trim() === text) input.value = "";
      store.set("pending", "n" + Date.now() + Math.random().toString(36).slice(2, 6), { text });
      update();
    } catch (x) {
      addErr.textContent = `Couldn't add it, and your text is still here. ${(x && x.message) || x}`;
    }
    addBtn.disabled = false;
  };
  const note = el("span");
  const refresh = btn("Refresh", async () => {
    refresh.disabled = true;
    note.textContent = "Refreshing…";
    await api.refresh().catch(() => {});
    refresh.disabled = false;
    if (!store.status()) note.textContent = `Up to date, ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    else says();
  });
  bar.append(btn("+", () => zoomMid(1.2)), btn("−", () => zoomMid(0.83)), btn("See all", () => fit()), refresh, note);
  const says = () => {
    if (store.status()) { note.textContent = store.status(); note.className = "ig-err"; }
    else if (note.className || !note.textContent) { note.className = ""; note.textContent = "Drop one idea on another to group them. Click one to open it."; }
  };

  const H = {}, hOf = (c) => H[c.id] || 96, on = (c) => c.where === "canvas" && !c.root;
  const saveView = () => v && write(viewKey, v);
  const put = (c) => store.set("pos", c.id, { x: c.x, y: c.y, g: c.g || null, where: c.where, into: c.into || null });
  const chats = () => Object.fromEntries(Object.entries(store.doc().chats).filter(([, x]) => x.chat).map(([id, x]) => [id, x.chat]));

  /** Cards from the store: a place for each (new ones get a free spot), and which are combined into another. */
  function build() {
    const doc = store.doc(), seeds = store.cards();
    const placed = seeds.map((s) => doc.pos[s.id]).filter(Boolean), fresh = !placed.length;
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
        const all = seeds.map((q) => doc.pos[q.id]).filter(Boolean);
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
  }
  const parts = (c) => S.cards.filter((q) => q.root === c.id);
  const mem = (g) => S.cards.filter((c) => c.g === g && on(c));
  const groupOf = (c) => (c.g && store.doc().groups[c.g] && mem(c.g).length > 1 ? c.g : null);
  const node = (id) => [...world.querySelectorAll(".ig-card")].find((e) => e.dataset.id === id);
  const box = (g) => {
    const m = mem(g), x = Math.min(...m.map((c) => c.x)) - 18, y = Math.min(...m.map((c) => c.y)) - 46;
    return { x, y, w: Math.max(...m.map((c) => c.x + W)) + 18 - x, h: Math.max(...m.map((c) => c.y + hOf(c))) + 18 - y };
  };
  const place = () => {
    world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    stage.style.backgroundPosition = `${v.x}px ${v.y}px`;
  };
  /** Draws again from the store, but not under someone's hand: a drag or a name being typed finishes first. */
  function update() {
    if (gone) return;
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest(".ig-group") && root.contains(document.activeElement);
    if (dragging || typing) { later = true; return; }
    later = false;
    build();
    render();
    if (!v) fit();
    if (sel && !busy) {
      if (S.cards.some((c) => c.id === sel)) panel();
      else shut();
    }
    says();
  }
  const released = () => { dragging = false; if (later) update(); };
  function render() {
    const focus = world.contains(document.activeElement) && document.activeElement.dataset.id;
    const ch = chats();
    world.replaceChildren();
    for (const c of S.cards.filter(on)) {
      const e = el("div", "ig-card" + (sel === c.id ? " sel" : ""));
      e.tabIndex = 0;
      e.dataset.id = c.id;
      e.setAttribute("role", "button");
      e.style.left = c.x + "px";
      e.style.top = c.y + "px";
      const s = el("small"), d = el("span", "ig-dot"), k = parts(c).length;
      d.style.background = COL[c.kind];
      s.append(d, c.kind);
      e.append(el("b", "", c.title), s);
      if (k) e.append(el("span", "ig-tag plain", `+ ${k} combined`));
      if (ch[c.id]) e.append(el("span", "ig-tag", "Exploring"));
      world.append(e);
      H[c.id] = e.offsetHeight;
      drag(e, c);
      e.onkeydown = (q) => q.key === "Enter" && open(c.id);
      if (focus === c.id) e.focus();
    }
    const groups = [...new Set(S.cards.filter(on).map(groupOf).filter(Boolean))];
    for (const g of groups) {
      const b = box(g), e = el("div", "ig-group"), i = el("input");
      Object.assign(e.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px" });
      i.value = store.doc().groups[g].name || "";
      i.setAttribute("aria-label", "Group name");
      i.onpointerdown = (x) => x.stopPropagation();
      i.oninput = () => store.set("groups", g, { name: i.value });
      i.onkeydown = (q) => { q.stopPropagation(); if (q.key === "Enter" || q.key === "Escape") i.blur(); };
      i.onblur = () => later && setTimeout(update, 0);
      e.append(i);
      world.prepend(e);
      dragGroup(e, g);
    }
    const was = {};
    tray.querySelectorAll("details").forEach((d) => (was[d.dataset.w] = d.open));
    tray.replaceChildren();
    const pend = Object.entries(store.doc().pending).filter(([, q]) => !q.done && q.text);
    if (pend.length) {
      const d = el("details", "ig-bin plain");
      d.dataset.w = "pend";
      d.open = was.pend ?? true;
      d.append(el("summary", "", `Being filed (${pend.length})`));
      for (const [id, q] of pend) {
        const r = el("div", "", q.text.length > 60 ? q.text.slice(0, 57) + "…" : q.text);
        r.append(btn("Hide", () => { store.set("pending", id, { text: q.text, done: true }); update(); }));
        d.append(r);
      }
      tray.append(d);
    }
    for (const [w, l] of [["park", "Parked"], ["gone", "Let go"]]) {
      const cs = S.cards.filter((c) => c.where === w && !c.root), d = el("details", "ig-bin");
      d.dataset.w = w;
      d.open = !!was[w];
      d.append(el("summary", "", `${l} (${cs.length})`));
      for (const c of cs) {
        const r = el("div", "", c.title);
        r.append(btn("Put back", () => { c.where = "canvas"; put(c); update(); }));
        d.append(r);
      }
      tray.append(d);
    }
    if (v) place();
  }
  const overBin = (x, y) => [...tray.querySelectorAll(".ig-bin:not(.plain)")].find((b) => { const r = b.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
  const target = (c) => { const cx = c.x + W / 2, cy = c.y + hOf(c) / 2; return S.cards.find((q) => q !== c && on(q) && cx > q.x && cx < q.x + W && cy > q.y && cy < q.y + hOf(q)); };
  const clear = () => root.querySelectorAll(".over").forEach((q) => q.classList.remove("over"));
  function drag(e, c) {
    e.onpointerdown = (p) => {
      if (p.button || dragging) return;
      p.stopPropagation();
      e.setPointerCapture(p.pointerId);
      dragging = true;
      const sx = p.clientX, sy = p.clientY, x0 = c.x, y0 = c.y;
      let moved = false;
      e.onpointermove = (m) => {
        const dx = m.clientX - sx, dy = m.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        e.classList.add("drag");
        c.x = x0 + dx / v.z;
        c.y = y0 + dy / v.z;
        e.style.left = c.x + "px";
        e.style.top = c.y + "px";
        const b = overBin(m.clientX, m.clientY), t = !b && target(c);
        clear();
        if (b) b.classList.add("over");
        else if (t) node(t.id).classList.add("over");
      };
      const end = (u) => {
        e.onpointermove = e.onpointerup = e.onpointercancel = null;
        clear();
        dragging = false;
        if (u.type === "pointercancel") { c.x = x0; c.y = y0; return update(); }
        if (!moved) return open(c.id);
        c.x = Math.round(c.x);
        c.y = Math.round(c.y);
        const b = overBin(u.clientX, u.clientY);
        if (b) {
          Object.assign(c, { where: b.dataset.w, g: null, x: x0, y: y0 });
          if (sel === c.id) { sel = null; pane.classList.remove("open"); }
        } else {
          const t = target(c);
          if (t) {
            if (!t.g || !store.doc().groups[t.g]) {
              t.g = "g" + Date.now() + Math.random().toString(36).slice(2, 6);
              store.set("groups", t.g, { name: "New group" });
              put(t);
            }
            c.g = t.g;
            c.x = t.x;
            c.y = t.y + hOf(t) + 14;
            let guard = 0, q;
            while ((q = mem(c.g).find((z) => z !== c && Math.abs(z.x - c.x) < W && c.y < z.y + hOf(z) + 8 && c.y + hOf(c) > z.y - 8)) && guard++ < 40) c.y = q.y + hOf(q) + 14;
          } else if (c.g) {
            const r = mem(c.g).filter((q) => q !== c);
            if (!r.some((q) => Math.abs(q.x - c.x) < W + 60 && Math.abs(q.y - c.y) < Math.max(hOf(q), hOf(c)) + 60)) c.g = null;
          }
        }
        put(c);
        update();
      };
      e.onpointerup = e.onpointercancel = end;
    };
  }
  function dragGroup(e, g) {
    e.onpointerdown = (p) => {
      if (p.button || dragging) return;
      p.stopPropagation();
      e.setPointerCapture(p.pointerId);
      dragging = true;
      let moved = false;
      const m = mem(g).map((c) => [c, c.x, c.y]), sx = p.clientX, sy = p.clientY;
      e.onpointermove = (q) => {
        moved = true;
        for (const [c, x, y] of m) {
          c.x = x + (q.clientX - sx) / v.z;
          c.y = y + (q.clientY - sy) / v.z;
          const t = node(c.id);
          t.style.left = c.x + "px";
          t.style.top = c.y + "px";
        }
        const b = box(g);
        e.style.left = b.x + "px";
        e.style.top = b.y + "px";
      };
      e.onpointerup = e.onpointercancel = (u) => {
        e.onpointermove = e.onpointerup = e.onpointercancel = null;
        if (moved && u.type === "pointerup") for (const [c] of m) { c.x = Math.round(c.x); c.y = Math.round(c.y); put(c); }
        else if (moved) later = true;
        released();
        if (!moved && u.type === "pointerup" && sel && !busy) shut();
      };
    };
  }
  stage.onpointerdown = (p) => {
    if (p.button || !v) return;
    if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
    stage.setPointerCapture(p.pointerId);
    stage.classList.add("pan");
    const sx = p.clientX - v.x, sy = p.clientY - v.y;
    let moved = false;
    stage.onpointermove = (m) => {
      if (!moved && Math.hypot(m.clientX - p.clientX, m.clientY - p.clientY) < 5) return;
      moved = true;
      v.x = m.clientX - sx;
      v.y = m.clientY - sy;
      place();
    };
    stage.onpointerup = stage.onpointercancel = (u) => {
      stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
      stage.classList.remove("pan");
      saveView();
      // A click on the empty canvas, not a drag, deselects.
      if (!moved && u.type === "pointerup" && sel && !busy) shut();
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
    const r = stage.getBoundingClientRect();
    zoom(Math.exp(-Math.max(-60, Math.min(60, w.deltaY)) * 0.006), w.clientX - r.left, w.clientY - r.top);
  };
  stage.addEventListener("wheel", wheel, { passive: false });
  function fit() {
    const c = S.cards.filter(on), w = stage.clientWidth || 1000, t = stage.clientHeight || 700;
    if (!c.length) { v = { x: 0, y: 0, z: 1 }; return place(); }
    const x = Math.min(...c.map((q) => q.x)), y = Math.min(...c.map((q) => q.y)), X = Math.max(...c.map((q) => q.x + W)), Y = Math.max(...c.map((q) => q.y + hOf(q)));
    const z = Math.max(0.25, Math.min(1.1, (w - 60) / (X - x), (t - 160) / (Y - y)));
    v = { z, x: (w - (X - x) * z) / 2 - x * z, y: 70 + (t - 160 - (Y - y) * z) / 2 - y * z };
    place();
    saveView();
  }
  function open(id) { sel = id; err = ""; update(); }
  function shut() { sel = null; pane.classList.remove("open"); update(); }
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
    b.append(el("div", "ig-lab", "On the card, as filed"), el("div", "ig-words", c.words || "Only the title so far."));
    const more = parts(c);
    for (const q of more) {
      const r = el("div", "ig-row");
      r.append(btn("Split back out", () => {
        // Anything that came in through it stays with this idea.
        for (const z of S.cards) if (z.into === q.id) { z.into = c.id; put(z); }
        Object.assign(q, { into: null, where: "canvas", g: null, x: c.x + W + 40, y: c.y + 20 });
        put(q);
        update();
      }));
      b.append(el("div", "ig-lab", `Combined in: ${q.title}`), el("div", "ig-words", q.words || "Only the title."), r);
    }
    const g = groupOf(c);
    if (g) {
      b.append(el("div", "ig-lab", "Grouped with"));
      for (const q of mem(g).filter((z) => z !== c)) {
        const r = el("div", "ig-row");
        r.append(btn(q.title, () => open(q.id)), btn("Combine into this", () => { q.into = c.id; q.g = null; put(q); update(); }));
        b.append(r);
      }
    }
    const r = el("div", "ig-row");
    const away = (w) => () => { c.where = w; c.g = null; put(c); shut(); };
    r.append(btn("Park it", away("park")), btn("Let it go", away("gone")));
    if (g) r.append(btn("Take out of group", () => { c.g = null; c.x = box(g).x + box(g).w + 30; put(c); update(); }));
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
  const esc = (k) => { if (k.key === "Escape" && sel) { k.stopPropagation(); shut(); } };
  root.addEventListener("keydown", esc);
  update();
  return {
    update,
    dispose() {
      gone = true;
      saveView();
      stage.removeEventListener("wheel", wheel);
      root.removeEventListener("keydown", esc);
      root.replaceChildren();
    },
  };
}
