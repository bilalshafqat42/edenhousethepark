import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

import { flagEmoji, phoneCountry } from "@/lib/phone-countries";
import { CONTACT_FORM_FIELDS } from "@/content/sections/contactForm";

test("each default country code has a flag file and a sample number that passes the form's check", () => {
  const codes = CONTACT_FORM_FIELDS.find((f) => f.key === "country-codes").defaultValue.map((c) => c.code);
  for (const code of codes) {
    const c = phoneCountry(code);
    assert.ok(c, code);
    assert.ok(existsSync(`public${c.flag}`), c.flag);
    assert.match(c.example, /^[0-9\s]{6,15}$/, `${code} ${c.example}`);
  }
  assert.equal(phoneCountry("+971").iso, "AE");
});

test("unknown codes and odd keys give no country", () => {
  assert.equal(phoneCountry("+999"), null);
  assert.equal(phoneCountry("__proto__"), null);
  assert.equal(phoneCountry("toString"), null);
  assert.equal(flagEmoji("AE"), "🇦🇪");
  assert.equal(flagEmoji("x"), "");
});
