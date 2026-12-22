"use client";

import { forwardRef, useCallback, useRef } from "react";

import { isFirstFocusClick, keepCallingCode } from "@/lib/phone-keep-code";

/*
 * The <input> inside the chat's phone field (react-phone-number-input's
 * `inputComponent`). Two jobs, both before the library reads the text:
 *
 *  - When the box FIRST gets focus from outside, the cursor goes to the end
 *    of the value, so new digits follow the "+971" rather than land in front
 *    of it. Later taps inside the box leave the cursor where the person
 *    tapped (see isFirstFocusClick), so a digit in the middle can be fixed.
 *  - If digits still end up before the "+code", they are moved after the
 *    selected country's code (see phone-keep-code.js), so the number is never
 *    re-read as another country. The selected code arrives as
 *    data-calling-code (Chat.js numberInputProps).
 */
function caretToEnd(input) {
  if (!input || typeof input.setSelectionRange !== "function") return;
  /* After the browser has placed its own caret for the tap or focus. */
  setTimeout(() => {
    const end = input.value.length;
    try {
      input.setSelectionRange(end, end);
    } catch {
      /* some input types refuse selection ranges; nothing to do */
    }
  }, 0);
}

const PhoneTextInput = forwardRef(function PhoneTextInput(
  { onChange, onFocus, onClick, "data-calling-code": callingCode, ...props },
  ref,
) {
  /* When the box last got focus from outside (0 = not focused yet). */
  const focusedAt = useRef(0);

  const handleChange = useCallback(
    (event) => {
      const fixed = keepCallingCode(event.target.value, callingCode);
      if (fixed !== event.target.value) {
        event.target.value = fixed;
        caretToEnd(event.target);
      }
      onChange?.(event);
    },
    [callingCode, onChange],
  );

  const handleFocus = useCallback(
    (event) => {
      focusedAt.current = Date.now();
      caretToEnd(event.target);
      onFocus?.(event);
    },
    [onFocus],
  );

  const handleClick = useCallback(
    (event) => {
      /* Only the tap that brought the focus; later taps keep their caret. */
      if (isFirstFocusClick(focusedAt.current)) caretToEnd(event.target);
      focusedAt.current = 0;
      onClick?.(event);
    },
    [onClick],
  );

  return (
    <input
      {...props}
      ref={ref}
      onChange={handleChange}
      onFocus={handleFocus}
      onClick={handleClick}
    />
  );
});

export default PhoneTextInput;
