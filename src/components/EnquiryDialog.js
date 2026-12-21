"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import { LOGO_PATH } from "@/components/Loader/logo-path";
import InlineText from "@/components/InlineText";
import { gsap } from "@/lib/gsap";

/*
 * The enquiry form in a pop-up, opened by every call to action on the page:
 * any element with data-enquire="<purpose>" (Request Callback, Get Prices &
 * Floor Plans, View Floor Plan Samples, Download Brochure, Submit Request,
 * Enquire Now). The pop-up's heading is the clicked button's own label, and
 * the purpose travels with the enquiry; "brochure" and "floor-plans" unlock
 * that download on the thank-you page. Each button keeps a real href (the
 * contact section), so it still works before the script has loaded.
 *
 * Built on the native <dialog> (focus stays inside, Esc closes, the page
 * behind is inert). GSAP: the backdrop fades, the panel rises and settles,
 * then the heading and fields follow in a short stagger; closing reverses
 * it quickly.
 */
const PURPOSE = /^[a-z-]{1,40}$/;

export default function EnquiryDialog({ buttonLabel, title, eyebrow, intro, pointsTitle, points, sideImage, formContent, closeLabel = "Close" }) {
  const pointList = (Array.isArray(points) ? points : []).map((p) => p?.text).filter(Boolean);
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const openerRef = useRef(null);
  const tlRef = useRef(null);
  // Set by open(): the next layout effect plays the opening animation
  const animateInRef = useRef(false);
  const [heading, setHeading] = useState(title);
  const [purpose, setPurpose] = useState("enquire");
  // A new form for each opening, so a half-filled earlier one does not linger
  const [formKey, setFormKey] = useState(0);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const open = useCallback((opener, nextPurpose, nextHeading) => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    openerRef.current = opener;
    setPurpose(nextPurpose);
    setHeading(nextHeading || title);
    setFormKey((k) => k + 1);
    dialog.showModal();
    document.documentElement.classList.add("is-modal-open");

    tlRef.current?.kill();
    const panel = panelRef.current;
    if (reduced()) {
      gsap.set(dialog, { opacity: 1 });
      gsap.set(panel, { clearProps: "transform,opacity" });
      return;
    }
    // Starting state at once, in the same task as showModal, so the pop-up is
    // never painted fully drawn before its animation (it was, for a frame or
    // more, when the next animation frame came late). The animation itself
    // starts in the layout effect below, once the new form is in the page.
    // Opacity only on the <dialog> itself: a GSAP transform on it makes GSAP
    // re-attach the element to measure it, which drops it out of the modal
    // top layer (focus and Esc stop working). Movement is on the panel.
    gsap.set(dialog, { opacity: 0 });
    gsap.set(panel, { y: 48, scale: 0.97, opacity: 0 });
    animateInRef.current = true;
  }, [title]);

  // Runs after React has put the new opening's form in the page and before
  // the browser paints: the panel rises, then the heading and fields follow.
  useLayoutEffect(() => {
    if (!animateInRef.current) return;
    animateInRef.current = false;
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const items = panel.querySelectorAll(".enquiry__title, .form > .field, .form > .phone, .form > .form__consent, .form > .form__actions");
    tlRef.current = gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(dialog, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0)
      .to(panel, { y: 0, scale: 1, opacity: 1, duration: 0.8 }, 0.05)
      .fromTo(items, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.045 }, 0.2);
  }, [formKey]);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    tlRef.current?.kill();
    if (reduced()) { dialog.close(); return; }
    tlRef.current = gsap.timeline({ onComplete: () => dialog.close() })
      .to(panelRef.current, { y: 24, scale: 0.98, opacity: 0, duration: 0.25, ease: "power2.in" }, 0)
      .to(dialog, { opacity: 0, duration: 0.3, ease: "power1.in" }, 0.05);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    // Every call to action on the page opens this pop-up
    const onClick = (e) => {
      const trigger = e.target.closest?.("[data-enquire]");
      if (!trigger || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const wanted = trigger.getAttribute("data-enquire");
      open(trigger, PURPOSE.test(wanted) ? wanted : "enquire", trigger.textContent.replace(/\s+/g, " ").trim());
    };
    // Esc: animate out instead of the instant native close
    const onCancel = (e) => { e.preventDefault(); close(); };
    const onClose = () => {
      document.documentElement.classList.remove("is-modal-open");
      gsap.set(panelRef.current, { clearProps: "transform,opacity" });
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener?.isConnected && opener.offsetParent !== null) opener.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onClose);
    return () => {
      document.removeEventListener("click", onClick);
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onClose);
      tlRef.current?.kill();
    };
  }, [open, close]);

  return (
    <>
      <button type="button" className="btn register__btn" data-enquire="enquire" aria-haspopup="dialog">
        <InlineText value={buttonLabel} inLink />
      </button>
      <dialog
        ref={dialogRef}
        className="enquiry"
        aria-labelledby="enquiry-title"
        // A click on the backdrop (the dialog element itself) closes it
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        <div className="enquiry__panel" ref={panelRef}>
          {/* Wide screens: the hero image, darkened, with the logo and what the visitor receives */}
          <aside className="enquiry__side">
            {sideImage && <Image src={sideImage} alt="" fill sizes="420px" className="enquiry__side-img" />}
            <svg className="enquiry__logo" viewBox="0 0 140 100" role="img" aria-label="Eden House The Park"><path d={LOGO_PATH} /></svg>
            {(pointsTitle || pointList.length > 0) && (
              <div className="enquiry__points">
                {pointsTitle && <p className="enquiry__points-title"><InlineText value={pointsTitle} /></p>}
                <ul>
                  {pointList.map((text, i) => <li key={i}><InlineText value={text} /></li>)}
                </ul>
              </div>
            )}
          </aside>
          <div className="enquiry__main">
            <button type="button" className="enquiry__close" onClick={close} aria-label={closeLabel}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
            {eyebrow && <p className="eyebrow enquiry__eyebrow"><InlineText value={eyebrow} /></p>}
            <h2 className="display-40 enquiry__title" id="enquiry-title"><InlineText value={heading} /></h2>
            {intro && <p className="body-sm enquiry__intro"><InlineText value={intro} /></p>}
            <ContactForm key={formKey} content={formContent} purpose={purpose} />
          </div>
        </div>
      </dialog>
    </>
  );
}
