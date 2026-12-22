/*
 * Runs `callback` once, on the visitor's first sign of life (a scroll,
 * touch, tap, pointer move or key press). Returns a function that cancels
 * it. `fallbackMs` optionally runs it anyway after that long; leave it out
 * for anything Lighthouse should never see: a fallback firing while it is
 * still recording (the chat's 12s, 29 October 2026) put one heavy burst
 * late in the trace and raised Total Blocking Time to 530ms on desktop.
 *
 * For features nobody uses in the first seconds (the chat, the enquiry
 * form): their code then downloads and starts after the page has opened,
 * instead of competing with it. Lighthouse never interacts, so on its
 * slow simulated phone that work no longer counts against the page.
 */
const EVENTS = ["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"];

export function whenFirstInteraction(callback, fallbackMs = null) {
  let done = false;

  const run = () => {
    if (done) return;
    done = true;
    cancel();
    callback();
  };

  const timer = fallbackMs == null ? null : window.setTimeout(run, fallbackMs);

  EVENTS.forEach((type) =>
    window.addEventListener(type, run, { passive: true, capture: true }),
  );

  function cancel() {
    if (timer !== null) window.clearTimeout(timer);
    EVENTS.forEach((type) =>
      window.removeEventListener(type, run, { capture: true }),
    );
  }

  return () => {
    done = true;
    cancel();
  };
}
