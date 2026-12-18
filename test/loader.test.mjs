import { test } from "node:test";
import assert from "node:assert/strict";
import { waitForSettledLogo, LOADER_BOOT_SCRIPT, LOADER_SEEN_KEY } from "../src/lib/loader.js";

test("waits until the logo is fully drawn in the current pass", () => {
  assert.equal(waitForSettledLogo(0), 2380); // 85% of 2800
  assert.equal(waitForSettledLogo(1000), 1380);
  assert.equal(waitForSettledLogo(2800 + 1000), 1380); // second pass
});

test("leaves at once when the logo is already complete", () => {
  assert.equal(waitForSettledLogo(2380), 0);
  assert.equal(waitForSettledLogo(2799), 0);
  assert.equal(waitForSettledLogo(2800 * 3 + 2500), 0);
});

test("bad times never hold the loader", () => {
  assert.equal(waitForSettledLogo(NaN), 0);
  assert.equal(waitForSettledLogo(-5), 0);
  assert.equal(waitForSettledLogo(Infinity), 0);
});

test("boot script reads the session flag safely", () => {
  assert.match(LOADER_BOOT_SCRIPT, /^\(function\(\)\{try\{/);
  assert.ok(LOADER_BOOT_SCRIPT.includes("6500"));
  assert.ok(LOADER_BOOT_SCRIPT.includes(JSON.stringify(LOADER_SEEN_KEY)));
});
