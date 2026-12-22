import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePhoneNumberFromString } from "libphonenumber-js/max";

import { FIRST_FOCUS_CLICK_MS, isFirstFocusClick, keepCallingCode } from "@/lib/phone-keep-code";

const source = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("digits typed before '+971' still give +971 (the selected country is kept)", () => {
  const fixed = keepCallingCode("501234567+971", "971");
  assert.equal(fixed, "+971501234567");

  const phone = parsePhoneNumberFromString(fixed);
  assert.equal(phone.countryCallingCode, "971");
  assert.equal(phone.country, "AE");
  assert.equal(phone.isValid(), true);

  /* Without the fix the same keystrokes would read as another country. */
  const raw = parsePhoneNumberFromString("+501234567971");
  assert.notEqual(raw?.countryCallingCode, "971");
});

test("a few stray digits before the code go straight after it; the country never changes", () => {
  assert.equal(keepCallingCode("5+971 50 123 4567", "971"), "+9715501234567");
  assert.equal(parsePhoneNumberFromString(keepCallingCode("5+971 50 123 4567", "971")).countryCallingCode, "971");
  assert.equal(keepCallingCode("7911123456+44", "44"), "+447911123456");
  assert.equal(parsePhoneNumberFromString("+447911123456").countryCallingCode, "44");
});

test("normal input is left alone", () => {
  for (const v of ["+971501234567", "+971 50", "+", "", "971501234567"]) {
    assert.equal(keepCallingCode(v, "971"), v);
  }
  assert.equal(keepCallingCode(undefined, "971"), undefined);
  assert.equal(keepCallingCode("+971", ""), "+971");
});

test("without a known code the digits are still kept, after the typed code", () => {
  assert.equal(keepCallingCode("50+971", ""), "+97150");
  assert.equal(keepCallingCode("()+971", "971"), "+971");
});

test("the chat phone field uses the fix, starts the cursor at the end and is left-aligned in Arabic too", () => {
  /* Source checks: these files are client components with CSS, not run in node. */
  const chat = source("src/components/Chat/Chat.js");
  const phone = chat.slice(chat.indexOf("<PhoneField"), chat.indexOf("/>", chat.indexOf("<PhoneField")));
  assert.match(phone, /inputComponent=\{PhoneTextInput\}/);
  assert.match(phone, /numberInputProps=\{\{\s*"data-calling-code":\s*selectedCallingCode\s*\}\}/);
  assert.match(phone, /onCountryChange=/);

  const input = source("src/components/Chat/PhoneTextInput.js");
  assert.match(input, /keepCallingCode\(event\.target\.value, callingCode\)/);
  assert.match(input, /onFocus=\{handleFocus\}/);
  assert.match(input, /onClick=\{handleClick\}/);
  assert.match(input, /setSelectionRange\(end, end\)/);

  /* Focus always moves the caret; a click only when it is the focusing tap. */
  const focus = input.slice(input.indexOf("const handleFocus"), input.indexOf("const handleClick"));
  assert.match(focus, /focusedAt\.current = Date\.now\(\)/);
  assert.match(focus, /caretToEnd\(event\.target\)/);
  const click = input.slice(input.indexOf("const handleClick"), input.indexOf("return (", input.indexOf("const handleClick")));
  assert.match(click, /if \(isFirstFocusClick\(focusedAt\.current\)\) caretToEnd\(event\.target\);/);
  assert.match(click, /focusedAt\.current = 0;/);
  assert.equal((click.match(/caretToEnd\(/g) ?? []).length, 1, "no unconditional caret move on click");

  const css = source("src/components/Chat/Chat.module.css");
  const rtl = css.slice(css.indexOf('.chatPanel[dir="rtl"] .phoneInput :global(.PhoneInputInput)'));
  assert.match(rtl.slice(0, rtl.indexOf("}")), /text-align:\s*left/);
});

test("cursor to the end only on the first focus: the focusing tap yes, later taps no", () => {
  const focusedAt = 1_800_000_000_000;
  /* The tap that brought the focus (click just after the focus event). */
  assert.equal(isFirstFocusClick(focusedAt, focusedAt), true);
  assert.equal(isFirstFocusClick(focusedAt, focusedAt + 250), true);
  assert.equal(isFirstFocusClick(focusedAt, focusedAt + FIRST_FOCUS_CLICK_MS), true);
  /* A later tap inside the box: leave the caret where the person tapped. */
  assert.equal(isFirstFocusClick(focusedAt, focusedAt + FIRST_FOCUS_CLICK_MS + 1), false);
  assert.equal(isFirstFocusClick(focusedAt, focusedAt + 60_000), false);
  /* After the focusing tap the handler resets focusedAt to 0: every later tap is "no". */
  assert.equal(isFirstFocusClick(0, focusedAt), false);
  assert.equal(isFirstFocusClick(undefined, focusedAt), false);
  /* A clock that went backwards is not a first-focus tap. */
  assert.equal(isFirstFocusClick(focusedAt, focusedAt - 1), false);
});

test("every chat bubble has dir=\"auto\"", () => {
  const bubble = source("src/components/Chat/ChatMessage.js");
  assert.match(bubble, /<div dir="auto">\{children\}<\/div>/);
});
