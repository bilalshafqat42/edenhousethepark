/*
 * The contact form's wording and choices. What a visitor picks is sent with
 * the lead exactly as written here, so changing an option changes what
 * sales sees on new leads.
 */
export const CONTACT_FORM_FIELDS = [
  { key: "first-name-label", label: "First name field", type: "TEXT", defaultValue: "First name" },
  { key: "first-name-placeholder", label: "First name, hint inside the box", type: "TEXT", defaultValue: "Enter your first name" },
  { key: "last-name-label", label: "Last name field", type: "TEXT", defaultValue: "Last name" },
  { key: "last-name-placeholder", label: "Last name, hint inside the box", type: "TEXT", defaultValue: "Enter your last name" },
  { key: "role-label", label: "'I'm a' field", type: "TEXT", defaultValue: "I'm a" },
  {
    key: "role-options",
    label: "'I'm a' choices",
    type: "LIST",
    itemLabel: "Choice",
    itemFields: [{ key: "label", label: "Choice", type: "TEXT" }],
    defaultValue: [{ label: "Broker" }, { label: "Buyer" }],
  },
  { key: "residence-label", label: "Residence type field", type: "TEXT", defaultValue: "Residence type" },
  // Replaces "residence-options" (2 and 3 bedrooms only): a saved list is
  // never overwritten by a new default, so the 4-bedroom choice needs a new key.
  {
    key: "residence-choices",
    label: "Residence type choices",
    type: "LIST",
    itemLabel: "Choice",
    itemFields: [{ key: "label", label: "Choice", type: "TEXT" }],
    defaultValue: [{ label: "Two-bedroom" }, { label: "Three-bedroom" }, { label: "Four-bedroom" }],
  },
  { key: "phone-label", label: "Mobile phone field", type: "TEXT", defaultValue: "Mobile phone" },
  {
    key: "phone-placeholder",
    label: "Mobile phone, hint inside the box",
    type: "TEXT",
    helperText: "Used only when the chosen country has no sample number; known countries show a sample mobile number (e.g. 50 123 4567 for +971).",
    defaultValue: "Mobile number",
  },
  { key: "country-code-label", label: "Country code list, name read by screen readers", type: "TEXT", defaultValue: "Country code" },
  {
    key: "country-codes",
    label: "Country codes",
    type: "LIST",
    itemLabel: "Code",
    helperText: "A plus and the calling code, e.g. +971. The first one is preselected.",
    itemFields: [{ key: "code", label: "Code", type: "TEXT" }],
    defaultValue: ["+971", "+966", "+974", "+965", "+973", "+968", "+44", "+1", "+91"].map((code) => ({ code })),
  },
  { key: "email-label", label: "Email field", type: "TEXT", defaultValue: "Email" },
  { key: "email-placeholder", label: "Email, hint inside the box", type: "TEXT", defaultValue: "name@example.com" },
  {
    key: "consent-text",
    label: "Consent text next to the tick box",
    type: "TEXT",
    long: true,
    helperText: "The links to /terms and Refine's privacy policy are part of the text.",
    defaultValue:
      'By submitting this form, you agree to our <a href="/terms">Terms of Use</a> and <a href="https://refinedubai.com/privacy-policy/" target="_blank">Privacy Policy</a>, and you consent to Refine contacting you about Eden House The Park.',
  },
  { key: "missing-fields-message", label: "Message when fields are missing", type: "TEXT", defaultValue: "Please complete the highlighted fields." },
  {
    key: "send-error-message",
    label: "Message when the request could not be sent",
    type: "TEXT",
    defaultValue: "We could not send your request. Please try again.",
  },
  { key: "submit-label", label: "Button label", type: "TEXT", defaultValue: "Send request" },
  { key: "thank-you-title", label: "Thank-you heading", type: "TEXT", defaultValue: "Thank you" },
  { key: "thank-you-text", label: "Thank-you text", type: "TEXT", defaultValue: "Our team will be in touch shortly." },
];
