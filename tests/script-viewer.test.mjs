import test from "node:test";
import assert from "node:assert/strict";
import { scopeCss, readTarget, viewTarget, isHtmlAttachment, scriptLabel, VIEW_HOST } from "../plugin.js";

test("page selectors point at the viewer's boxes", () => {
  const out = scopeCss(":root{--a:1} html{x:1} body{margin:0} body.dark p{y:1} .bodyish{z:1} :root:not([data-theme=light]){q:1}");
  assert.match(out, /\.bs-root\{--a:1\}/);
  assert.match(out, /\.bs-root\{x:1\}/);
  assert.match(out, /\.bs-body\{margin:0\}/);
  assert.match(out, /\.bs-body\.dark p\{y:1\}/);
  assert.match(out, /\.bodyish\{z:1\}/);
  assert.match(out, /\.bs-root:not\(\[data-theme=light\]\)/);
});

test("width media queries become container queries; colour scheme and print stay", () => {
  const out = scopeCss("@media (max-width: 820px){.beat{display:block}} @media screen and (min-width:600px){a{b:c}} @media (prefers-color-scheme: dark){:root{x:1}} @media print{.wrap{p:0}}");
  assert.match(out, /@container bsv \(max-width: 820px\) \{\.beat/);
  assert.match(out, /@container bsv \(min-width:600px\) \{/);
  assert.match(out, /@media \(prefers-color-scheme: dark\)\{\.bs-root\{x:1\}/);
  assert.match(out, /@media print\{/);
});

test("nothing can load from outside", () => {
  const out = scopeCss("@import url(https://e.x/a.css); body{background:url(https://e.x/b.png)} @font-face{font-family:X;src:url(x.woff)}");
  assert.doesNotMatch(out, /https?:|@import|@font-face|url\(/);
});

test("keyframe steps are left alone", () => {
  assert.match(scopeCss("@keyframes k{from{o:0} 50%{o:.5} to{o:1}}"), /from\{o:0\} 50%\{o:\.5\} to\{o:1\}/);
});

test("view targets round-trip and only match our own host", () => {
  const t = viewTarget("http://buzz-media.localhost/x.html?a=1&b=2", "https://workrooms.bravebrand.com/media/x.html", "script.html");
  assert.ok(t.startsWith(`https://${VIEW_HOST}/view?`));
  assert.deepEqual(readTarget(t), { source: "http://buzz-media.localhost/x.html?a=1&b=2", url: "https://workrooms.bravebrand.com/media/x.html", name: "script.html" });
  assert.equal(readTarget("https://example.com/view?s=x"), null);
  assert.equal(readTarget(`https://${VIEW_HOST}/other?s=x`), null);
  assert.equal(readTarget("not a url"), null);
});

test("HTML attachments are recognised by type, name or address", () => {
  assert.ok(isHtmlAttachment({ kind: "file", mime: "text/html", url: "https://w/media/a" }));
  assert.ok(isHtmlAttachment({ kind: "file", name: "script.html", url: "https://w/media/a" }));
  assert.ok(isHtmlAttachment({ kind: "file", url: "https://w/media/abc.html" }));
  assert.ok(!isHtmlAttachment({ kind: "image", mime: "text/html", url: "x" }));
  assert.ok(!isHtmlAttachment({ kind: "file", mime: "text/markdown", name: "script.md", url: "https://w/media/a.md" }));
});

test("titles lose the BraveBrand tail", () => {
  assert.deepEqual(scriptLabel("Five businesses | BraveBrand recording script", "script.html"), { title: "Five businesses", isScript: true });
  assert.deepEqual(scriptLabel("", "notes.html"), { title: "notes", isScript: false });
});
