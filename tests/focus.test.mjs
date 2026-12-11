import assert from "node:assert/strict";
import test from "node:test";
import { focusOf, validFocus } from "../plugin.js";

test("the garden opens on one idea only for a well-formed focus route", () => {
  assert.ok(validFocus({ focus: "n1796958166abcd" }));
  assert.ok(!validFocus({ focus: "" }));
  assert.ok(!validFocus({ focus: 3 }));
  assert.ok(!validFocus("n1"));
  assert.ok(!validFocus(null));
  assert.equal(focusOf({ kind: "page", route: { version: 1, params: { focus: "abc-1" } } }), "abc-1");
  assert.equal(focusOf({ kind: "page", route: { version: 2, params: { focus: "abc-1" } } }), null);
  assert.equal(focusOf({ kind: "page" }), null);
  assert.equal(focusOf(undefined), null);
});
