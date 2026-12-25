import { test } from "node:test";
import assert from "node:assert/strict";

import { applyCopyUpdates, sameCopy } from "@/lib/copy-updates";

test("old wording, typed in any case, becomes the new copy", () => {
  const out = applyCopyUpdates("hero", { title: "Homes along the Dubai Water Canal ", body: "x", image: "/a.jpg" });
  assert.equal(out.title, "Living inside a park,<br>on the Dubai Water Canal");
  // The one-line wording from the review table gets the break too
  assert.equal(applyCopyUpdates("hero", { title: "Living inside a park, on the Dubai Water Canal" }).title, "Living inside a park,<br>on the Dubai Water Canal");
  assert.equal(out.body, "x");
  assert.equal(out.image, "/a.jpg");
});

test("anything an editor has changed is left alone", () => {
  const content = { heading: "Our own heading" };
  assert.deepEqual(applyCopyUpdates("intro", content), content);
  assert.equal(applyCopyUpdates("location", { heading: "Something new" }).heading, "Something new");
});

test("list items change by position and old text, keeping their images", () => {
  const canal = "Direct access to the 6.4 km canal promenade, with waterfront views and walkable surroundings.";
  const slides = [
    { image: "https://media.refinedubai.com/a.jpg", title: "Life Along the Canal", text: canal, alt: "Aerial view of the buildings along the Dubai Water Canal" },
    { image: "https://media.refinedubai.com/b.jpg", title: "Life Along the Canal", text: canal, alt: "Something an editor wrote" },
    { image: "https://media.refinedubai.com/c.jpg", title: "Rooted in the Greenery", text: "Beside Al Safa Park, seven low-rise buildings sit within a richly landscaped setting.", alt: "Rooted in the Greenery" },
  ];
  const out = applyCopyUpdates("place", { slides }).slides;
  assert.deepEqual(out.map((s) => s.title), ["Life along the canal", "Views to the city", "Rooted in the greenery"]);
  assert.equal(out[1].alt, "Something an editor wrote");
  assert.deepEqual(out.map((s) => s.image), slides.map((s) => s.image));
  assert.equal(slides[0].title, "Life Along the Canal", "the panel's data is not changed in place");
});

test("the hospitality figure becomes 7 low-rise buildings only when it is still the old figure", () => {
  const stats = [{}, {}, {}, { figure: "Eden House", count: "", label: "Hospitality" }];
  assert.deepEqual(applyCopyUpdates("intro", { stats }).stats[3], { figure: "7", count: "7", label: "Low-rise buildings" });
  const edited = [{}, {}, {}, { figure: "12", count: "", label: "Hospitality" }];
  assert.deepEqual(applyCopyUpdates("intro", { stats: edited }).stats[3], edited[3]);
});

test("curly and straight quotes match", () => {
  assert.ok(sameCopy("Crema d’Orcia", "crema d'orcia"));
});

test("sections without updates pass straight through", () => {
  const content = { a: 1 };
  assert.equal(applyCopyUpdates("appearance", content), content);
  assert.equal(applyCopyUpdates("hero", null), null);
});

test("metadata, header button, footer links and pop-up heading take the new wording", () => {
  const seo = applyCopyUpdates("seo", {
    "meta-title": "Eden House The Park by Refine | Low-Rise Living On The Canal",
    "meta-description": "Low-Rise Residences On The Dubai Water Canal, Developed By H&H",
    "og-title": "",
  });
  assert.equal(seo["meta-title"], "Eden House The Park | Low-rise living on the Dubai Water Canal");
  assert.match(seo["meta-description"], /^Seven low-rise buildings beside Al Safa Park/);
  assert.equal(seo["og-title"], "", "a blank share title still falls back to the page title");
  assert.equal(applyCopyUpdates("navigation", { "cta-label": "Request Callback" })["cta-label"], "Request a callback");
  const footer = applyCopyUpdates("footer", {
    "explore-links": [{ label: "About", href: "#about" }, { label: "Payment Plan", href: "#payment-plan" }, { label: "Floor Plans", href: "#floor-plans" }],
    "privacy-label": "Privacy Policy",
    "manage-cookies-label": "Manage Cookies",
  });
  assert.deepEqual(footer["explore-links"].map((l) => l.label), ["About", "Payment plan", "Floor plans"]);
  assert.equal(footer["explore-links"][1].href, "#payment-plan");
  assert.equal(footer["privacy-label"], "Privacy policy");
  assert.equal(footer["manage-cookies-label"], "Manage cookies");
  assert.equal(applyCopyUpdates("contact", { "form-title": "Register Your Interest" })["form-title"], "Register your interest");
});

test("the Terms page shows the general Terms of use in place of the holding notice, and real text is kept", async () => {
  const { NOTICE, TERMS_BODY } = await import("@/content/sections/legal");
  assert.equal(applyCopyUpdates("terms", { body: NOTICE }).body, TERMS_BODY);
  assert.equal(applyCopyUpdates("terms", { title: "Terms & Conditions" }).title, "Terms of use");
  assert.equal(applyCopyUpdates("terms", { body: "<p>Final legal text</p>" }).body, "<p>Final legal text</p>");
  assert.equal(applyCopyUpdates("privacy", { body: NOTICE }).body, NOTICE);
});

test("residence choices read 'Two-bedroom' style, even when the panel has '2 Bedroom'", () => {
  const out = applyCopyUpdates("contactForm", { "residence-choices": [{ label: "2 Bedroom" }, { label: "3 bedroom" }, { label: "4 Bedroom" }] });
  assert.deepEqual(out["residence-choices"].map((c) => c.label), ["Two-bedroom", "Three-bedroom", "Four-bedroom"]);
});

test("image descriptions follow the new slide titles and photos", () => {
  const plans = applyCopyUpdates("floorPlans", { plans: [
    { image: "https://media.example/new-4br.jpg", "image-alt": "Corridor with green marble walls" },
    { image: "/images/renders/marble-corridor.jpg", "image-alt": "Corridor with green marble walls" },
  ] }).plans;
  assert.equal(plans[0]["image-alt"], "Four-bedroom living room with city views");
  assert.equal(plans[1]["image-alt"], "Corridor with green marble walls");
  assert.equal(applyCopyUpdates("interiors", { slides: [{}, { alt: "A Refined Material Palette" }] }).slides[1].alt, "Natural materials and geometric harmony");
  assert.equal(applyCopyUpdates("place", { slides: [{ alt: "Aerial view of the buildings along the Dubai Water Canal" }] }).slides[0].alt, "The canal promenade");
});
