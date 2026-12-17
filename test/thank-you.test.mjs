import { test } from "node:test";
import assert from "node:assert/strict";

import { thankYouHref } from "@/lib/thank-you";

test("brochure and floor plans enquiries ask the thank-you page for their download", () => {
  assert.equal(thankYouHref("brochure"), "/thank-you?download=brochure");
  assert.equal(thankYouHref("floor-plans"), "/thank-you?download=floor-plans");
});

test("every other enquiry goes to the plain thank-you page", () => {
  for (const purpose of ["callback", "prices", "request", "enquire", "", undefined, "../evil"]) {
    assert.equal(thankYouHref(purpose), "/thank-you");
  }
});
