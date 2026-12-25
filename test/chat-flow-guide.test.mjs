import { chatTextFromContent } from "../src/content/sections/chatText.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { countryFromLanguages, normaliseCountry, pickPhoneCountry } from "@/lib/phone-country";
import { headerCountry } from "@/lib/visitor-country";
import { initialTrackingData, trackingFields } from "@/lib/campaign-tracking";
import { applyCopyUpdates } from "@/lib/copy-updates";
import { AUTO_OPEN, BUSINESS_HOURS, DEFAULT_CALL_NUMBER, DEFAULT_WHATSAPP_NUMBER, SLOT_WINDOWS, STRINGS, TEASER } from "@/components/Chat/chatFlow";

const source = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("phone country: Cloudflare's country first, then time zone, then language, then AE", () => {
  assert.equal(pickPhoneCountry({ ipCountry: "SA", timeZone: "Europe/London" }), "SA");
  assert.equal(pickPhoneCountry({ timeZone: "Asia/Dubai", languages: ["en-GB"] }), "AE");
  assert.equal(pickPhoneCountry({ timeZone: "Europe/London" }), "GB");
  assert.equal(countryFromLanguages(["ar", "en-IN"]), "IN");
  assert.equal(pickPhoneCountry({}), "AE");
});

test("visitor country comes only from CF-IPCountry; unknown, Tor and junk give null", () => {
  assert.equal(headerCountry(new Headers({ "cf-ipcountry": "gb" })), "GB");
  for (const value of ["XX", "T1", "ZZ", "GBR", ""]) {
    assert.equal(headerCountry(new Headers({ "cf-ipcountry": value })), null, value);
  }
  assert.equal(headerCountry(new Headers()), null);
  assert.equal(normaliseCountry(undefined), null);
  // No third-party lookup: the route never sends the visitor's IP anywhere
  assert.doesNotMatch(source("src/app/api/visitor-country/route.js"), /fetch\(/);
});

test("chat leads carry every campaign field, blank when unknown", () => {
  const fields = trackingFields({ utm_source: "google", gclid: "abc" });
  assert.deepEqual(Object.keys(fields), Object.keys(initialTrackingData));
  assert.equal(fields.utm_source, "google");
  assert.equal(fields.gclid, "abc");
  assert.equal(fields.utm_medium, "");
});

test("guide timings and office hours: opens after 6s, teaser 15s or 40%, gone after 8s, Mon-Fri 9:00-17:00", () => {
  assert.equal(AUTO_OPEN.delaySeconds, 6);
  assert.equal(TEASER.delaySeconds, 15);
  assert.equal(TEASER.scrollPercent, 40);
  assert.equal(TEASER.visibleSeconds, 8);
  assert.deepEqual(BUSINESS_HOURS.workdays, [1, 2, 3, 4, 5]);
  assert.equal(BUSINESS_HOURS.day_start, "09:00");
  assert.equal(BUSINESS_HOURS.day_end, "17:00");
  assert.deepEqual(SLOT_WINDOWS.map((w) => `${w.start}-${w.end}`), ["10:00-12:00", "15:00-17:00"]);
});

test("guide opening lines, with the project name filled in from the panel", () => {
  assert.equal(STRINGS.en.greetingTitle, "Welcome to {{project_name}}. How can we help?");
  assert.equal(applyCopyUpdates("chatTextEn", { greetingTitle: "Hi there, welcome to {{project_name}} by Refine!" }).greetingTitle, STRINGS.en.greetingTitle);
  assert.match(STRINGS.en.greetingSubtitle, /the floor plans, the payment plan/);
  assert.doesNotMatch(STRINGS.en.greetingSubtitle, /prices/);
  assert.match(STRINGS.ar.greetingSubtitle, /بالمخططات/);
  assert.match(STRINGS.en.scheduleText, /9:00–17:00 \(Dubai time\)/);
  assert.match(STRINGS.en.consentText, /^By continuing, you agree to be contacted/);
});

test("a panel still holding the old chat wording shows the guide wording; edited text is kept", () => {
  const out = applyCopyUpdates("chatTextEn", {
    greetingTitle: "Hi there, thanks for visiting {{project_name}} by Refine.",
    scheduleText: "Our experts are back Mon–Fri, 9 AM–6 PM. When should we call you?",
    greetingSubtitle: "Something an editor wrote",
  });
  assert.equal(out.greetingTitle, STRINGS.en.greetingTitle);
  assert.equal(out.scheduleText, STRINGS.en.scheduleText);
  assert.equal(out.greetingSubtitle, "Something an editor wrote");
  const ar = applyCopyUpdates("chatTextAr", { greetingTitle: "مرحباً، شكراً لزيارتك {{project_name}} من Refine." });
  assert.equal(ar.greetingTitle, STRINGS.ar.greetingTitle);
});

test("chat source: no consent tick box, no intro card, chat lead marked and counted", () => {
  const chat = source("src/components/Chat/Chat.js");
  assert.doesNotMatch(chat, /type="checkbox"/);
  assert.doesNotMatch(chat, /introCard|textUsButton|WIDGET_STATE\.INTRO/);
  assert.match(chat, /consent: true/);
  assert.match(chat, /form_source: "chat"/);
  assert.match(chat, /\.\.\.trackingFields\(captureCampaignTracking\(\)\)/);
  assert.match(chat, /trackEvent\("contact_submit", \{ form_source: "chat" \}\)/);
  for (const trigger of ["auto_open", "toggle_button", "teaser_button"]) {
    assert.match(chat, new RegExp(`trackEvent\\("chat_open", \\{ trigger: "${trigger}" \\}\\)`));
  }
  assert.match(source("src/app/page.js"), /<LazyChat /);
  // Tracking only after "Accept" on the cookie bar
  assert.match(source("src/lib/analytics.js"), /allowsAnalytics\(readConsent\(\)\)/);
});

test("chat keeps Eden's own numbers, not Mövenpick's", () => {
  assert.equal(DEFAULT_CALL_NUMBER, "+97144230167");
  assert.equal(DEFAULT_WHATSAPP_NUMBER, "");
});

test("buttons and labels saved in Title Case show in sentence case", () => {
  assert.equal(applyCopyUpdates("payment", { eyebrow: "Payment Plan", "before-label": "BEFORE HANDOVER" }).eyebrow, "Payment plan");
  assert.equal(applyCopyUpdates("payment", { "before-label": "BEFORE HANDOVER" })["before-label"], "Before handover");
  assert.equal(applyCopyUpdates("contactForm", { "submit-label": "Submit A Request" })["submit-label"], "Send request");
  assert.equal(applyCopyUpdates("contactForm", { "submit-label": "Send" })["submit-label"], "Send");
  const nav = applyCopyUpdates("navigation", { links: [{ label: "About" }, { label: "Payment Plan", href: "#p" }] }).links;
  assert.deepEqual(nav, [{ label: "About" }, { label: "Payment plan", href: "#p" }]);
  assert.equal(applyCopyUpdates("footer", { partners: [{ label: "Development By", name: "H&H" }] }).partners[0].label, "Development by");
  assert.equal(applyCopyUpdates("floorPlans", { plans: [{ "row-2-label": "Balcony Area" }] }).plans[0]["row-2-label"], "Balcony area");
  assert.equal(applyCopyUpdates("intro", { "request-label": "Submit Request" })["request-label"], "Request a callback");
});

test("the chat header no longer shows 'by Refine', even when the panel still has it", () => {
  assert.equal(applyCopyUpdates("chatTextEn", { headerSubtitle: "by Refine" }).headerSubtitle, "");
  assert.equal(applyCopyUpdates("chatTextAr", { headerSubtitle: "من Refine" }).headerSubtitle, "");
  assert.equal(chatTextFromContent({ headerSubtitle: "" }, "en").headerSubtitle, "");
});

test("the online badge is in sentence case, even when the panel has 'We Are Online'", () => {
  assert.equal(STRINGS.en.onlineBadge, "We are online");
  assert.equal(applyCopyUpdates("chatTextEn", { onlineBadge: "We Are Online" }).onlineBadge, "We are online");
});

test("chat buttons and labels are in sentence case, panel copies included", () => {
  const out = applyCopyUpdates("chatTextEn", { tryAgain: "Try Again", startNewEnquiry: "Start New Enquiry", "option-unit-3br": "3 Bedroom" });
  assert.equal(out.tryAgain, "Try again");
  assert.equal(out.startNewEnquiry, "Start new enquiry");
  assert.equal(out["option-unit-3br"], "Three-bedroom");
});
