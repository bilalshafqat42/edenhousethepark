// The "Light wipe" preloader shows once per browser session. This script runs
// in <head> before the page paints: on a first visit it adds "eh-loading" to
// <html>, which shows the loader (and locks scrolling) from the very first
// frame. On a repeat visit in the same session the class is never added, so
// the loader never flashes. If sessionStorage is blocked, no loader is shown.
export const LOADER_SEEN_KEY = "eh-loader-seen";
export const LOADER_CLASS = "eh-loading";
// Fired on window when the loader starts fading out (the hero intro waits for it).
export const LOADER_DONE_EVENT = "eh:loader-done";
// Set on <html> when the loader starts fading, so code that starts later
// knows the event has already fired.
export const LOADER_LEAVING_ATTR = "data-loader-leaving";

/** True while the loader is up and has not started to leave. */
export function isLoaderCovering(root = document.documentElement) {
  return root.classList.contains(LOADER_CLASS) && !root.hasAttribute(LOADER_LEAVING_ATTR);
}


// Timings, in milliseconds.
export const LOADER_PASS_MS = 2800; // one wipe pass, also the minimum display time
export const LOADER_MAX_MS = 5000; // hide regardless after this
export const LOADER_FADE_MS = 400;
export const LOADER_REMOVE_MS = 450;
// From this point in a pass the logo is complete and the wipe line has faded,
// so the loader can leave without stopping the wipe halfway.
export const LOADER_SETTLED_AT = 0.85;
// Safety net if the page's JavaScript is slow or fails: the boot script itself
// takes the loader down (and unlocks scrolling) at this point.
export const LOADER_FAILSAFE_MS = 6500;

export const LOADER_BOOT_SCRIPT = `(function(){try{if(sessionStorage.getItem(${JSON.stringify(LOADER_SEEN_KEY)}))return;var r=document.documentElement;r.classList.add(${JSON.stringify(LOADER_CLASS)});setTimeout(function(){r.classList.remove(${JSON.stringify(LOADER_CLASS)})},${LOADER_FAILSAFE_MS})}catch(e){}})();`;

/**
 * How long to wait before hiding so the loader leaves on a fully drawn logo.
 * `elapsed` is the time into the wipe animation; returns 0 when it is
 * already in the settled part of a pass.
 */
export function waitForSettledLogo(elapsed, pass = LOADER_PASS_MS, settledAt = LOADER_SETTLED_AT) {
  if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
  const into = elapsed % pass;
  const settled = pass * settledAt;
  return into >= settled ? 0 : Math.ceil(settled - into);
}
