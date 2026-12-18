"use client";

import { useEffect } from "react";

/*
 * Starts a file download once the thank-you page has shown (the visible
 * button stays as a fallback). Only once per file per browser session, so a
 * refresh does not download it again.
 */
export default function AutoDownload({ href }) {
  useEffect(() => {
    if (!href) return undefined;
    const key = `eh-downloaded:${href}`;
    try {
      if (sessionStorage.getItem(key)) return undefined;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage blocked: still download once now.
    }
    const timer = window.setTimeout(() => {
      const link = document.createElement("a");
      link.href = href;
      link.download = "";
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
    }, 700);
    return () => window.clearTimeout(timer);
  }, [href]);
  return null;
}
