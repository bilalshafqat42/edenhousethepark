"use client";

import { useEffect, useRef, useState } from "react";
import InlineText from "@/components/InlineText";

// Menu for screens up to 1000px, where the header links are hidden.
// Keyboard: Esc closes and returns focus to the toggle; Tab stays inside.
export default function MobileMenu({
  links,
  ctaLabel,
  ctaHref = "#contact",
  enquire = true,
  menuLabel = "Menu",
  openLabel = "Open menu",
  closeLabel = "Close menu",
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.querySelector("a")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      } else if (e.key === "Tab") {
        // Keep focus on the menu and its toggle (the close button) while open
        const items = [buttonRef.current, ...panelRef.current.querySelectorAll("a[href]")].filter(Boolean);
        const first = items[0];
        const last = items[items.length - 1];
        if (!items.includes(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("menu-open");
    // Widened past 1000px (or a tablet turned), the menu is gone: close it,
    // so its focus trap does not hold Tab on hidden links
    const wide = window.matchMedia("(min-width: 1001px)");
    const onWide = () => { if (wide.matches) setOpen(false); };
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="menu-toggle"
        aria-label={open ? closeLabel : openLabel}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true" className={open ? "menu-toggle__icon is-open" : "menu-toggle__icon"} />
      </button>

      <nav
        id="mobile-menu"
        ref={panelRef}
        className={open ? "mobile-menu is-open" : "mobile-menu"}
        aria-label={menuLabel}
        // Stays rendered so it can animate; closed, it is hidden in CSS and inert
        inert={!open}
      >
        <ul>
          {links.map((item, i) => (
            <li key={`${item.href}-${i}`} style={{ "--i": i }}>
              <a href={item.href} onClick={() => setOpen(false)}><InlineText value={item.label} inLink /></a>
            </li>
          ))}
        </ul>
        <a href={ctaHref} className="btn btn--fill" style={{ "--i": links.length }} {...(enquire ? { "data-enquire": "callback" } : {})} onClick={() => setOpen(false)}><InlineText value={ctaLabel} inLink /></a>
      </nav>
    </>
  );
}
