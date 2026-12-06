// node --test tests/  — pure helpers for Learn's suggestions sidebar.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseSuggestions, decisionOf, undecided, learnText, merge, emptyDoc } from "../plugin.js";

const real = "/Users/Shared/BraveBrand/Agents/Simon/content-workshop/stations/8-learn/suggestions/2026-12-07.json";

test("parses the live suggestions file", () => {
  const s = parseSuggestions(readFileSync(real, "utf8"));
  assert.equal(s.read, "2026-12-07");
  assert.equal(s.items.length, 7);
  assert.deepEqual([...new Set(s.items.map((x) => x.lane))].sort(), ["data", "outside", "remake"]);
  assert.ok(s.items.every((x) => typeof x.verified === "boolean"));
});

test("bad or missing input gives null, never throws", () => {
  for (const t of ["", "not json", "{}", '{"v":2,"suggestions":[]}', '{"v":1}', undefined, null]) assert.equal(parseSuggestions(t), null);
  const s = parseSuggestions('```json\n{"v":1,"suggestions":[{"id":"a","title":" T ","lane":"weird"},{"title":"no id"},{"id":"b","title":""}]}\n```');
  assert.equal(s.items.length, 1);
  assert.deepEqual(s.items[0], { id: "a", title: "T", lane: "data", type: "", why: "", verified: true, evidence: "", subtype: "" });
});

test("decisions live in settings and merge like any entry", () => {
  const sug = parseSuggestions('{"v":1,"suggestions":[{"id":"a","title":"A"},{"id":"b","title":"B"}]}');
  const d = emptyDoc();
  assert.equal(undecided(d, sug), 2);
  d.settings["learn:a"] = { d: "added", t: 5 };
  assert.equal(decisionOf(d, "a"), "added");
  assert.equal(undecided(d, sug), 1);
  // Undo writes d:null newer; the other device's older "added" loses.
  const other = emptyDoc(); other.settings["learn:a"] = { d: null, t: 9 };
  const m = merge(d, other);
  assert.equal(decisionOf(m, "a"), null);
  assert.equal(undecided(m, sug), 2);
  assert.equal(undecided(d, null), 0);
});

test("idea text carries title, why and evidence", () => {
  const t = learnText({ title: "T", why: "Because.", evidence: "reads/x.md" }, "2026-12-07");
  assert.equal(t.split("\n")[0], "T");
  assert.match(t, /Because\./);
  assert.match(t, /read of 2026-12-07\. Evidence: reads\/x\.md; bets in content-workshop/);
});

test("summary, subtype and dates for the friendly header", async () => {
  const m = await import("../plugin.js");
  const s = m.parseSuggestions(JSON.stringify({ v: 1, read: "2026-12-07", summary: " Hi ", suggestions: [{ id: "a", title: "T", subtype: "website" }] }));
  assert.equal(s.summary, "Hi");
  assert.equal(s.items[0].subtype, "website");
  assert.equal(m.niceDate("2026-12-07"), "7 Dec 2026");
  assert.equal(m.parseSuggestions(JSON.stringify({ v: 1, suggestions: [] })).summary, "");
});
