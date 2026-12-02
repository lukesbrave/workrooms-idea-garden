// Idea garden: Luke's video ideas on a free canvas inside Workrooms.
// Cards come from the Canvas (JSON) of one private channel, written by Simon from the Content OS.
// Where cards sit, groups and Parked/Let go are kept on this device only.
// "Explore this idea" starts a Solo chat with Simon: the idea goes in its Canvas, and a first message wakes the agent.

export const inject = ["react", "pages", "relay", "navigation"];

const BOARD = "15621d03-a4b1-4409-8ced-b8abc1e125d3";
const AGENT = "3b6b757e0baac9dfd36139e318c060869a121444d4852fce55faa17bcb1940ec";
const W = 210;
const KEY = "bravebrand.idea-garden.layout.1";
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
.ig-bar{position:absolute;left:14px;bottom:14px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;right:240px;color:var(--text-subtle);font-size:12.5px;pointer-events:none}.ig-bar button{pointer-events:auto;color:var(--text-standard)}
.ig-tray{position:absolute;right:14px;bottom:14px;width:210px}
.ig-bin{background:var(--surface-panel);border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:12px;padding:9px 12px;margin-top:8px}
.ig-bin summary{cursor:pointer;font-weight:600}.ig-bin div{font-size:12.5px;display:flex;justify-content:space-between;gap:8px;margin-top:6px;align-items:center}.ig-bin div button{padding:1px 7px}
.ig-panel{position:absolute;right:0;top:0;bottom:0;width:min(400px,100%);background:var(--surface-panel);border-left:1px solid color-mix(in srgb,currentColor 14%,transparent);z-index:60;display:none;flex-direction:column}
.ig-panel.open{display:flex}.ig-panel header{padding:16px 18px;display:flex;gap:10px;align-items:start}.ig-panel h2{margin:0;flex:1;font-size:18px}
.ig-body{flex:1;overflow:auto;padding:0 18px 16px}.ig-words{white-space:pre-wrap;background:var(--surface-inset);border-radius:10px;padding:12px 14px;margin:6px 0 14px}
.ig-lab{color:var(--text-subtle);font-size:12.5px;font-weight:600}.ig-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.ig-foot{padding:12px 18px}.ig-err{color:var(--text-danger);margin:8px 0 0}
.ig-note{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:10px;padding:24px}
`;

export const canvasFor = (c) =>
  [
    `# Exploring: ${c.title}`,
    "",
    "One video idea from Luke's Idea garden, opened from the board. Read /Users/Shared/BraveBrand/Agents/Simon/content-workshop/AGENTS.md first.",
    "",
    `Content OS card: ${c.id} (kind: ${c.kind}).`,
    "",
    "## The idea, as filed on its card",
    "",
    (c.words || "Only the title so far.").split("\n").map((l) => `> ${l}`).join("\n"),
    "",
    "## Rules for the agent here",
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

export function apply(ctx) {
  const React = ctx.react;
  const h = React.createElement;

  function Garden() {
    const host = React.useRef(null);
    const [snap, setSnap] = React.useState(() => ctx.relay.snapshot());
    React.useEffect(() => ctx.relay.subscribe(() => setSnap(ctx.relay.snapshot())), []);
    const [state, setState] = React.useState({ status: "loading" });
    const [turn, setTurn] = React.useState(0);
    const ready = snap.status === "ready";
    React.useEffect(() => {
      if (!ready) return undefined;
      let on = true;
      setState((s) => (s.cards ? s : { status: "loading" }));
      (async () => {
        const event = await snap.session.canvas.read(BOARD);
        if (!event) throw new Error("The board has no ideas in it yet.");
        const cards = parseCards(event.content);
        if (on) setState({ status: "ready", cards, rev: event.id });
      })().catch((e) => on && setState((s) => (s.cards ? { ...s, error: String(e.message || e) } : { status: "error", error: String(e.message || e) })));
      return () => {
        on = false;
      };
    }, [ready, snap.session, turn]);
    const live = React.useRef(snap);
    live.current = snap;
    const cards = state.cards;
    React.useEffect(() => {
      if (!cards || !host.current) return undefined;
      return mount(host.current, cards, {
        scope: snap.scope || "",
        refresh: () => setTurn((t) => t + 1),
        explore: (card, existing, created) => explore(live.current, card, existing, created),
        // Only a loaded list can say a chat is gone; until then assume it is there, so no second chat is made.
        exists: (id) => {
          const list = live.current.session.channels.list();
          return list.status !== "ready" || list.channels.some((c) => c.id === id && !c.archived);
        },
      });
    }, [state.rev, snap.scope]);
    return h(
      "div",
      { className: "ig" },
      h("style", null, CSS),
      h("div", { ref: host, style: { position: "absolute", inset: 0 } }),
      !cards && h("div", { className: "ig-note" }, h("p", null, state.status === "error" ? `Couldn't load your ideas. ${state.error}` : ready ? "Loading your ideas…" : "Connecting to Workrooms…"), state.status === "error" && h("button", { type: "button", onClick: () => setTurn((t) => t + 1) }, "Try again")),
      cards && state.error && h("div", { style: { position: "absolute", top: 10, left: 14, zIndex: 20 }, className: "ig-err" }, `Showing the last copy. ${state.error}`),
    );
  }

  function go(snap, id) {
    return ctx.navigation.open({ version: 1, kind: "conversation", scope: { communityOrigin: snap.origin, viewer: snap.viewer }, channelId: id });
  }

  /** Opens the idea's chat, or starts it: create with the agent as a member, Canvas, first message, then open. */
  async function explore(snap, card, existing, created) {
    if (snap.status !== "ready") throw new Error("Workrooms isn't connected yet.");
    if (existing) {
      await go(snap, existing);
      return existing;
    }
    const id = crypto.randomUUID();
    const s = snap.session;
    const canvas = canvasFor(card);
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

/** The canvas itself, in plain DOM inside `root`. Returns its cleanup. */
function mount(root, seeds, api) {
  const key = `${KEY}:${api.scope}`;
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  const pos = saved.pos || {};
  const S = { cards: [], groups: saved.groups || [], chats: saved.chats || {} };
  const n = {}, o = { opinion: [0, 0], "proof / demo": [860, 40], "utility how-to": [0, 480], unsorted: [860, 330] };
  for (const s of seeds) {
    const kind = COL[s.kind] ? s.kind : "unsorted", k = (n[kind] = (n[kind] ?? -1) + 1), [ox, oy] = o[kind], cols = kind === "utility how-to" ? 2 : 3;
    const p = pos[s.id] || { x: ox + (k % cols) * 245 + ((k * 37) % 22), y: oy + Math.floor(k / cols) * 150 + ((k * 53) % 26), g: null, where: s.parked ? "park" : "canvas" };
    S.cards.push({ ...s, kind, ...p });
  }
  let v = saved.view || null, sel = null, busy = null, err = "";
  const save = () => {
    const p = { ...pos };
    for (const c of S.cards) p[c.id] = { x: c.x, y: c.y, g: c.g, where: c.where };
    try {
      localStorage.setItem(key, JSON.stringify({ pos: p, groups: S.groups, chats: S.chats, view: v }));
    } catch {}
  };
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
  const stage = el("div", "ig-stage"), world = el("div", "ig-world"), bar = el("div", "ig-bar"), tray = el("div", "ig-tray"), pane = el("aside", "ig-panel");
  stage.append(world);
  pane.setAttribute("aria-label", "Idea");
  root.append(stage, bar, tray, pane);
  bar.append(btn("+", () => zoomMid(1.2)), btn("−", () => zoomMid(0.83)), btn("See all", () => fit()), btn("Refresh", () => api.refresh()), el("span", "", "Drop one idea on another to group them. Click one to open it."));
  const H = {}, hOf = (c) => H[c.id] || 96, on = (c) => c.where === "canvas";
  const apply = () => {
    world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    stage.style.backgroundPosition = `${v.x}px ${v.y}px`;
  };
  const mem = (g) => S.cards.filter((c) => c.g === g.id && on(c));
  const node = (id) => [...world.querySelectorAll(".ig-card")].find((e) => e.dataset.id === id);
  const box = (g) => {
    const m = mem(g), x = Math.min(...m.map((c) => c.x)) - 18, y = Math.min(...m.map((c) => c.y)) - 46;
    return { x, y, w: Math.max(...m.map((c) => c.x + W)) + 18 - x, h: Math.max(...m.map((c) => c.y + hOf(c))) + 18 - y };
  };
  function render() {
    S.groups = S.groups.filter((g) => {
      const m = mem(g);
      if (m.length > 1) return true;
      for (const c of S.cards) if (c.g === g.id) c.g = null;
      return false;
    });
    const focus = world.contains(document.activeElement) && document.activeElement.dataset.id;
    world.replaceChildren();
    for (const c of S.cards.filter(on)) {
      const e = el("div", "ig-card" + (sel === c.id ? " sel" : ""));
      e.tabIndex = 0;
      e.dataset.id = c.id;
      e.setAttribute("role", "button");
      e.style.left = c.x + "px";
      e.style.top = c.y + "px";
      const s = el("small"), d = el("span", "ig-dot");
      d.style.background = COL[c.kind];
      s.append(d, c.kind);
      e.append(el("b", "", c.title), s);
      if (S.chats[c.id]) e.append(el("span", "ig-tag", "Exploring"));
      world.append(e);
      H[c.id] = e.offsetHeight;
      drag(e, c);
      e.onkeydown = (k) => k.key === "Enter" && open(c.id);
      if (focus === c.id) e.focus();
    }
    for (const g of S.groups) {
      const b = box(g), e = el("div", "ig-group"), i = el("input");
      Object.assign(e.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px" });
      i.value = g.name;
      i.setAttribute("aria-label", "Group name");
      i.onpointerdown = (x) => x.stopPropagation();
      i.oninput = () => {
        g.name = i.value;
        save();
      };
      e.append(i);
      world.prepend(e);
      dragGroup(e, g);
    }
    const was = {};
    tray.querySelectorAll("details").forEach((d) => (was[d.dataset.w] = d.open));
    tray.replaceChildren();
    for (const [w, l] of [["park", "Parked"], ["gone", "Let go"]]) {
      const cs = S.cards.filter((c) => c.where === w), d = el("details", "ig-bin");
      d.dataset.w = w;
      d.open = !!was[w];
      d.append(el("summary", "", `${l} (${cs.length})`));
      for (const c of cs) {
        const r = el("div", "", c.title);
        r.append(btn("Put back", () => { c.where = "canvas"; render(); }));
        d.append(r);
      }
      tray.append(d);
    }
    if (v) apply();
    save();
  }
  const overBin = (x, y) => [...tray.querySelectorAll(".ig-bin")].find((b) => { const r = b.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
  const target = (c) => { const cx = c.x + W / 2, cy = c.y + hOf(c) / 2; return S.cards.find((q) => q !== c && on(q) && cx > q.x && cx < q.x + W && cy > q.y && cy < q.y + hOf(q)); };
  const clear = () => root.querySelectorAll(".over").forEach((q) => q.classList.remove("over"));
  function drag(e, c) {
    e.onpointerdown = (p) => {
      if (p.button) return;
      p.stopPropagation();
      e.setPointerCapture(p.pointerId);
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
        if (u.type === "pointercancel") { c.x = x0; c.y = y0; return render(); }
        if (!moved) return open(c.id);
        const b = overBin(u.clientX, u.clientY);
        if (b) {
          c.where = b.dataset.w;
          c.g = null;
          c.x = x0;
          c.y = y0;
          if (sel === c.id) return shut();
        } else {
          const t = target(c);
          if (t) {
            let g = S.groups.find((q) => q.id === t.g);
            if (!g) {
              g = { id: "g" + Date.now(), name: "New group" };
              S.groups.push(g);
              t.g = g.id;
            }
            c.g = g.id;
            c.x = t.x;
            c.y = t.y + hOf(t) + 14;
            let guard = 0, q;
            while ((q = mem(g).find((z) => z !== c && Math.abs(z.x - c.x) < W && c.y < z.y + hOf(z) + 8 && c.y + hOf(c) > z.y - 8)) && guard++ < 40) c.y = q.y + hOf(q) + 14;
          } else if (c.g) {
            const r = mem({ id: c.g }).filter((q) => q !== c);
            if (!r.some((q) => Math.abs(q.x - c.x) < W + 60 && Math.abs(q.y - c.y) < Math.max(hOf(q), hOf(c)) + 60)) c.g = null;
          }
        }
        render();
      };
      e.onpointerup = e.onpointercancel = end;
    };
  }
  function dragGroup(e, g) {
    e.onpointerdown = (p) => {
      if (p.button) return;
      p.stopPropagation();
      e.setPointerCapture(p.pointerId);
      const m = mem(g).map((c) => [c, c.x, c.y]), sx = p.clientX, sy = p.clientY;
      e.onpointermove = (q) => {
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
      e.onpointerup = e.onpointercancel = () => {
        e.onpointermove = e.onpointerup = e.onpointercancel = null;
        save();
      };
    };
  }
  stage.onpointerdown = (p) => {
    if (p.button) return;
    stage.setPointerCapture(p.pointerId);
    stage.classList.add("pan");
    const sx = p.clientX - v.x, sy = p.clientY - v.y;
    stage.onpointermove = (m) => { v.x = m.clientX - sx; v.y = m.clientY - sy; apply(); };
    stage.onpointerup = stage.onpointercancel = () => { stage.onpointermove = null; stage.classList.remove("pan"); save(); };
  };
  function zoom(f, x, y) {
    const z = Math.min(2.2, Math.max(0.25, v.z * f));
    v.x = x - ((x - v.x) * z) / v.z;
    v.y = y - ((y - v.y) * z) / v.z;
    v.z = z;
    apply();
    save();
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
    if (!c.length) { v = { x: 0, y: 0, z: 1 }; return apply(); }
    const x = Math.min(...c.map((q) => q.x)), y = Math.min(...c.map((q) => q.y)), X = Math.max(...c.map((q) => q.x + W)), Y = Math.max(...c.map((q) => q.y + hOf(q)));
    const z = Math.max(0.25, Math.min(1.1, (w - 60) / (X - x), (t - 130) / (Y - y)));
    v = { z, x: (w - (X - x) * z) / 2 - x * z, y: (t - 90 - (Y - y) * z) / 2 - y * z + 10 };
    apply();
    save();
  }
  function open(id) { sel = id; err = ""; render(); panel(); }
  function shut() { sel = null; pane.classList.remove("open"); render(); }
  function panel() {
    const c = S.cards.find((q) => q.id === sel);
    if (!c) return;
    pane.classList.add("open");
    pane.replaceChildren();
    const hd = el("header"), b = el("div", "ig-body"), f = el("div", "ig-foot"), x = btn("✕", shut);
    x.setAttribute("aria-label", "Close");
    hd.append(el("h2", "", c.title), x);
    b.append(el("div", "ig-lab", "On the card, as filed"), el("div", "ig-words", c.words || "Only the title so far."));
    const g = S.groups.find((q) => q.id === c.g);
    if (g) {
      const r = el("div", "ig-row");
      mem(g).filter((q) => q !== c).forEach((q) => r.append(btn(q.title, () => open(q.id))));
      b.append(el("div", "ig-lab", "Grouped with"), r);
    }
    const r = el("div", "ig-row");
    r.append(btn("Park it", () => { c.where = "park"; c.g = null; shut(); }), btn("Let it go", () => { c.where = "gone"; c.g = null; shut(); }));
    if (g) r.append(btn("Take out of group", () => { c.g = null; c.x += W + 60; render(); panel(); }));
    b.append(r);
    let chat = S.chats[c.id];
    const gone = chat && !api.exists(chat);
    if (gone) chat = undefined;
    const go = btn(busy ? "Opening…" : chat ? "Open its chat" : "Explore this idea", async () => {
      if (busy) return;
      busy = c.id;
      err = "";
      panel();
      try {
        await api.explore(c, chat, (id) => {
          S.chats[c.id] = id;
          save();
        });
      } catch (e) {
        err = `Couldn't open the chat. ${e && e.message ? e.message : e}`;
      }
      busy = null;
      render();
      if (sel) panel();
    }, "main");
    go.disabled = !!busy;
    f.append(go);
    if (err) f.append(el("p", "ig-err", err));
    pane.append(hd, b, f);
  }
  const esc = (k) => { if (k.key === "Escape" && sel) { k.stopPropagation(); shut(); } };
  root.addEventListener("keydown", esc);
  render();
  if (!v) fit();
  return () => {
    save();
    stage.removeEventListener("wheel", wheel);
    root.removeEventListener("keydown", esc);
    root.replaceChildren();
  };
}
