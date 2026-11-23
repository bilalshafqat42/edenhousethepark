import { test } from "node:test";
import assert from "node:assert/strict";

import { isSvg } from "@/lib/is-svg";

test("SVG addresses are recognised with or without a query or hash", () => {
  assert.equal(isSvg("/logo/eden-house-black.svg"), true);
  assert.equal(isSvg("https://media.refinedubai.com/site/qr.svg?v=2"), true);
  assert.equal(isSvg("https://media.refinedubai.com/site/QR.SVG#top"), true);
});

test("other images and empty values are not SVG", () => {
  assert.equal(isSvg("https://media.refinedubai.com/site/qr.png"), false);
  assert.equal(isSvg("/images/svg-photo.jpg"), false);
  assert.equal(isSvg("/images/a.svgz"), false);
  assert.equal(isSvg(""), false);
  assert.equal(isSvg(undefined), false);
});
