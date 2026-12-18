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

import { downloadHref, downloadSource, downloadFilename } from "@/lib/thank-you";

const SITE = "https://edenhousethepark.refinedubai.com";
const HOSTS = ["media.refinedubai.com"];

test("download links point at the same-site download route", () => {
  assert.equal(downloadHref("brochure"), "/api/download/brochure");
  assert.equal(downloadHref("floor-plans"), "/api/download/floor-plans");
  assert.equal(downloadHref("../etc"), "");
  assert.equal(downloadHref("__proto__"), "");
});

test("the server only fetches files from this site or the media host", () => {
  assert.equal(downloadSource("https://media.refinedubai.com/eden/b.pdf", SITE, HOSTS)?.href, "https://media.refinedubai.com/eden/b.pdf");
  assert.equal(downloadSource("/files/b.pdf", SITE, HOSTS)?.href, `${SITE}/files/b.pdf`);
  for (const bad of ["http://media.refinedubai.com/b.pdf", "https://evil.example/b.pdf", "//evil.example/b.pdf",
    "https://user:pw@media.refinedubai.com/b.pdf", "https://media.refinedubai.com.evil.example/b.pdf",
    "http://169.254.169.254/latest", "javascript:alert(1)", "", null]) {
    assert.equal(downloadSource(bad, SITE, HOSTS), null, String(bad));
  }
});

test("downloads get a clear file name", () => {
  assert.equal(downloadFilename("brochure", new URL("https://media.refinedubai.com/x/123-abc.pdf")), "Eden-House-The-Park-Brochure.pdf");
  assert.equal(downloadFilename("floor-plans", new URL("https://media.refinedubai.com/x/plans")), "Eden-House-The-Park-Floor-Plans.pdf");
});
