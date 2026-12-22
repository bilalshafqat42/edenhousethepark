"use client";

import { useEffect, useState } from "react";

import { whenFirstInteraction } from "@/lib/whenFirstInteraction";

/*
 * The chat widget, loaded on the visitor's first interaction (29 October
 * 2026) rather than with the page: it is the largest piece of script on
 * it, and nobody opens it in the first seconds. On a phone that start-up
 * work was counted against the page by Lighthouse. The launcher appears
 * as soon as the visitor scrolls, touches the screen or moves the mouse;
 * there is deliberately no timed fallback (see whenFirstInteraction).
 */
export default function LazyChat(props) {
  const [Chat, setChat] = useState(null);

  useEffect(
    () =>
      whenFirstInteraction(() => {
        import("./Chat").then((module) => setChat(() => module.default));
      }),
    [],
  );

  return Chat ? <Chat {...props} /> : null;
}
