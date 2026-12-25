"use client";

import { useCallback, useEffect, useState } from "react";

import { gsap } from "@/lib/gsap";
import styles from "./BackToTop.module.css";

// Shown once the visitor has scrolled past the hero.
const SHOW_AFTER = 600;

/*
 * Back to top: a square button beside the chat button, in the same style
 * (the chat's light/dark icon swap on hover). It always shows, even before
 * the chat has loaded, and glides to the top with GSAP like the page's
 * own in-page links.
 */
export default function BackToTop({ label = "Back to top" }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goToTop = useCallback(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(window, {
      scrollTo: { y: 0, autoKill: true },
      duration: reduced ? 0 : 1.1,
      ease: "power3.inOut",
      overwrite: true,
      onComplete: () => {
        // Keyboard users carry on from the top, as after a skip link
        const target = document.getElementById("main") || document.body;
        if (target !== document.body && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      },
    });
  }, []);

  return (
    <button
      type="button"
      className={styles.backToTop}
      data-visible={isVisible ? "true" : "false"}
      aria-label={label}
      aria-hidden={isVisible ? undefined : "true"}
      tabIndex={isVisible ? 0 : -1}
      onClick={goToTop}
    >
      <span className={styles.label} aria-hidden="true">{label}</span>
      <span className={styles.icon} aria-hidden="true">
        <span className={styles.lightIcon} />
        <span className={styles.darkIcon} />
      </span>
    </button>
  );
}
