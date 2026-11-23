"use client";

import { useEffect } from "react";
import { CONSENT_EVENT, allowsAnalytics, readConsent } from "@/lib/consent";
import { gtmScriptUrl } from "@/lib/gtm";

/*
 * Optional Google Tag Manager. Nothing is loaded without a container ID,
 * and nothing is loaded until the visitor has chosen "Accept" in the cookie
 * bar (now or on an earlier visit). Choosing it later loads GTM at once.
 * Hosts are allowed in next.config.mjs's Content-Security-Policy.
 */
// Google Analytics and Ads cookies left from an earlier "Accept", removed
// for this host and its parent domains once the visitor has said no.
function clearAnalyticsCookies() {
  const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^(_ga|_gid|_gat|_gcl)/.test(n));
  if (!names.length) return;
  const parts = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const name of names) for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
}

export default function GoogleTagManager({ id }) {
  useEffect(() => {
    if (!id) return undefined;
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.async = true;
      script.src = gtmScriptUrl(id);
      document.head.appendChild(script);
    };
    if (allowsAnalytics(readConsent())) load();
    else clearAnalyticsCookies();
    const onConsent = (e) => {
      if (allowsAnalytics(e.detail)) load();
      // Consent withdrawn after GTM started: a running container cannot be
      // unloaded, so reload without it (its cookies are cleared on the way)
      else if (loaded) window.location.reload();
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, [id]);

  return null;
}
