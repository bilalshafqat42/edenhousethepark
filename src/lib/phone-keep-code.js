/*
 * Digits typed in FRONT of the "+code" in the phone field.
 *
 * The field shows the selected country's "+971" before the visitor types.
 * If the cursor sits at the start (a tap there, or right-to-left text), the
 * digits land before it: "501234567+971". Read as it stands, that is a
 * different (or no) country. Instead the "+" and the selected country's
 * calling code go first and the stray digits follow straight after it:
 * "501234567+971" -> "+971501234567". The person's country never changes.
 *
 * Text that already starts with "+" (or has no "+") is returned unchanged:
 * only the misplaced case is touched.
 */
/*
 * Cursor to the end only when the box FIRST gets focus from outside. The tap
 * that gives it focus is part of that first focus: on phones the browser
 * puts the caret where the finger landed just after the focus event, so a
 * click within this window of the focus is treated as the same tap. Any
 * later tap (the box already has focus, no new focus event) leaves the caret
 * where the person tapped, so they can fix a digit in the middle.
 */
export const FIRST_FOCUS_CLICK_MS = 600;

export function isFirstFocusClick(focusedAt, now = Date.now()) {
  return (
    typeof focusedAt === "number" &&
    focusedAt > 0 &&
    now >= focusedAt &&
    now - focusedAt <= FIRST_FOCUS_CLICK_MS
  );
}

export function keepCallingCode(text, callingCode) {
  if (typeof text !== "string") return text;

  const plus = text.indexOf("+");
  if (plus <= 0) return text;

  const before = text.slice(0, plus).replace(/\D/g, "");
  const after = text.slice(plus).replace(/\D/g, "");
  const code = String(callingCode ?? "").replace(/\D/g, "");

  if (!before) return `+${after}`;
  if (!code) return `+${after}${before}`;

  const rest = after.startsWith(code) ? after.slice(code.length) : after;
  return `+${code}${before}${rest}`;
}
