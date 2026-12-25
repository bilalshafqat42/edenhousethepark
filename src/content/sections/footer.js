// The footer. Its Contact column lists the details from the Contact section.
export const FOOTER_FIELDS = [
  {
    key: "address",
    label: "Address (optional; shown under the logo when filled in)",
    type: "TEXT",
    defaultValue: "",
  },
  /*
   * Trakheesi permit (replaces the old "permit-text" and "qr-text" fields,
   * whose defaults were placeholders). The permit line shows only once a
   * number is filled in. The QR code falls back to the bundled Madmoun code.
   */
  {
    key: "verified-text",
    label: "DLD verification line (above the permit number)",
    type: "TEXT",
    helperText: "Shown only once the permit number is filled in.",
    defaultValue: "This listing has been verified by the Dubai Land Department.",
  },
  { key: "permit-label", label: "Trakheesi permit: text before the number", type: "TEXT", defaultValue: "DLD Permit No." },
  {
    key: "permit-number",
    label: "Trakheesi permit number",
    type: "TEXT",
    helperText: "Blank: the permit line and the DLD verification line are hidden.",
    defaultValue: "677961",
  },
  {
    key: "permit-qr",
    label: "Permit QR code (Madmoun)",
    type: "IMAGE",
    helperText: "The QR code issued with the permit, as a square PNG, JPG or SVG. Blank: the Eden House QR code built into the site is shown.",
    defaultValue: "",
  },
  { key: "permit-qr-alt", label: "Permit QR code description (alt text)", type: "TEXT", defaultValue: "Madmoun QR code for the Trakheesi permit" },
  // RERA registration, shown after the permit number on the same line.
  { key: "rera-label", label: "RERA: text before the number", type: "TEXT", defaultValue: "RERA Project No." },
  {
    key: "rera-number",
    label: "RERA number",
    type: "TEXT",
    helperText: "Blank: the RERA number is hidden.",
    defaultValue: "3382",
  },
  { key: "explore-heading", label: "Explore column heading", type: "TEXT", defaultValue: "Explore" },
  {
    key: "explore-links",
    label: "Explore links",
    type: "LIST",
    itemLabel: "Link",
    itemFields: [
      { key: "label", label: "Label", type: "TEXT" },
      { key: "href", label: "Link (e.g. #floor-plans)", type: "LINK" },
    ],
    defaultValue: [
      { label: "About", href: "#about" },
      { label: "Location", href: "#location" },
      { label: "Amenities", href: "#amenities" },
      { label: "Floor plans", href: "#floor-plans" },
      { label: "Payment plan", href: "#payment-plan" },
    ],
  },
  { key: "contact-heading", label: "Contact column heading", type: "TEXT", defaultValue: "Contact" },
  {
    key: "partners",
    label: "Partners",
    type: "LIST",
    itemLabel: "Partner",
    helperText: "Upload a logo to replace the built-in one; with no logo, the partner's name shows instead.",
    itemFields: [
      { key: "label", label: "Role (e.g. Development by)", type: "TEXT" },
      { key: "name", label: "Name (also the logo's alt text)", type: "TEXT" },
      { key: "logo", label: "Logo (optional, dark on transparent)", type: "IMAGE" },
    ],
    defaultValue: [
      { label: "Development by", name: "H&H", logo: "/images/partners/hh.svg" },
      { label: "Owned by", name: "Global Partners", logo: "/images/partners/global-partners.svg" },
      { label: "Sales partner", name: "Refine", logo: "/images/partners/refine.svg" },
    ],
  },
  { key: "copyright", label: "Copyright line", type: "TEXT", defaultValue: "©2026. Refine Project Management. All rights reserved" },
  { key: "manage-cookies-label", label: "Manage Cookies link", type: "TEXT", defaultValue: "Manage cookies" },
  { key: "privacy-label", label: "Privacy Policy link", type: "TEXT", defaultValue: "Privacy policy" },
  {
    key: "privacy-href",
    label: "Privacy Policy link address",
    type: "LINK",
    helperText: "Refine's company privacy policy by default. Use /privacy for this site's own Privacy page instead.",
    defaultValue: "https://refinedubai.com/privacy-policy/",
  },
  { key: "terms-label", label: "Terms of use link", type: "TEXT", defaultValue: "Terms of use" },
  { key: "cookie-policy-label", label: "Cookie policy link", type: "TEXT", defaultValue: "Cookie policy" },
  { key: "disclaimer-label", label: "Disclaimer link", type: "TEXT", defaultValue: "Disclaimer" },
];
