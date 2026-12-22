"use client";

import { allowsAnalytics, readConsent } from "@/lib/consent";

/*
 * Reports one real visitor action to Google Tag Manager (the chat opened, a
 * call or WhatsApp button tapped, a chat enquiry sent). Only once the
 * visitor has accepted analytics cookies ("Accept" on the cookie bar);
 * otherwise nothing is pushed, not even queued.
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window === "undefined") return;
  if (!allowsAnalytics(readConsent())) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...params });
}
