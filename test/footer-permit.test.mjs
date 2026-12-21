import test from "node:test";
import assert from "node:assert/strict";
import { applyCopyUpdates } from "../src/lib/copy-updates.js";

test("a footer saved with blank permit and RERA numbers shows the confirmed ones", () => {
  const out = applyCopyUpdates("footer", { "permit-number": "", "rera-number": " ", "permit-label": "Trakheesi permit no." });
  assert.equal(out["permit-number"], "677961");
  assert.equal(out["rera-number"], "3382");
  assert.equal(out["permit-label"], "DLD Permit No.");
});

test("a number typed in the panel is kept", () => {
  const out = applyCopyUpdates("footer", { "permit-number": "111111", "rera-number": "2222" });
  assert.equal(out["permit-number"], "111111");
  assert.equal(out["rera-number"], "2222");
});
