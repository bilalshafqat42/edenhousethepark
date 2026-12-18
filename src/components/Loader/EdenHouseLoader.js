"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LOGO_PATH } from "./logo-path";
import {
  LOADER_CLASS,
  LOADER_DONE_EVENT,
  LOADER_LEAVING_ATTR,
  LOADER_MAX_MS,
  LOADER_PASS_MS,
  LOADER_REMOVE_MS,
  LOADER_SEEN_KEY,
  waitForSettledLogo,
} from "@/lib/loader";
import styles from "./EdenHouseLoader.module.css";

/*
 * "Light wipe" preloader. Rendered on the server so it covers the page from
 * the first frame, but only visible while <html> has the eh-loading class
 * (set by LOADER_BOOT_SCRIPT on the first visit of a browser session).
 *
 * It hides once the window "load" event has fired and one full pass (2.8s)
 * has played, at a moment when the logo is fully drawn, and never later than
 * 5s after the page started loading. If the JavaScript is slow or fails, the
 * boot script removes it at 6.5s.
 */
export default function EdenHouseLoader() {
  const clipId = `eh-loader-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const logoId = `${clipId}-logo`;
  const [phase, setPhase] = useState("show"); // show -> done (fading) -> gone
  const wipeRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    // Repeat visit in this session: the overlay stays hidden by CSS.
    if (!root.classList.contains(LOADER_CLASS)) return;
    try {
      sessionStorage.setItem(LOADER_SEEN_KEY, "1");
    } catch {
      // Storage blocked: the loader still finishes normally.
    }

    const timers = [];
    const later = (fn, ms) => timers.push(window.setTimeout(fn, ms));
    let hidden = false;

    // Times are measured from the start of the page load, which is when the
    // loader first painted (before this component hydrated).
    const sinceStart = () => performance.now();

    const hide = () => {
      if (hidden) return;
      hidden = true;
      // Freeze the wipe so the logo stays as it is while the overlay fades.
      wipeRef.current?.getAnimations?.({ subtree: true }).forEach((a) => a.pause());
      setPhase("done");
      root.setAttribute(LOADER_LEAVING_ATTR, "");
      window.dispatchEvent(new Event(LOADER_DONE_EVENT));
      later(() => {
        root.classList.remove(LOADER_CLASS); // unlocks scrolling
        root.removeAttribute(LOADER_LEAVING_ATTR);
        setPhase("gone");
      }, LOADER_REMOVE_MS);
    };

    const hideWhenSettled = () => {
      if (hidden) return;
      const anim = wipeRef.current?.getAnimations?.({ subtree: true })[0];
      const wait = anim ? waitForSettledLogo(Number(anim.currentTime)) : 0;
      const left = Math.max(0, LOADER_MAX_MS - sinceStart());
      later(hide, Math.min(wait, left));
    };

    let loaded = document.readyState === "complete";
    let minimumPassed = sinceStart() >= LOADER_PASS_MS;
    const check = () => {
      if (loaded && minimumPassed) hideWhenSettled();
    };
    const onLoad = () => {
      loaded = true;
      check();
    };

    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    if (!minimumPassed) {
      later(() => {
        minimumPassed = true;
        check();
      }, LOADER_PASS_MS - sinceStart());
    }
    later(hide, Math.max(0, LOADER_MAX_MS - sinceStart())); // hard maximum
    check();

    return () => {
      window.removeEventListener("load", onLoad);
      timers.forEach((t) => window.clearTimeout(t));
      root.classList.remove(LOADER_CLASS);
      root.removeAttribute(LOADER_LEAVING_ATTR);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`${styles.overlay}${phase === "done" ? ` ${styles.done}` : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.label}>Loading Eden House The Park</span>
      <svg
        ref={wipeRef}
        className={styles.logo}
        viewBox="-2 -2 144 104"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <path id={logoId} d={LOGO_PATH} />
          <clipPath id={clipId}>
            <rect className={styles.reveal} x="-2" y="-2" width="144" height="104" />
          </clipPath>
        </defs>
        <use href={`#${logoId}`} className={styles.base} />
        <use href={`#${logoId}`} clipPath={`url(#${clipId})`} />
        <rect className={styles.line} x="-2" y="-4" width="0.8" height="108" />
      </svg>
    </div>
  );
}
