/*
 * Register your interest: a full-width render with a heading, text and an
 * "Enquire Now" button that opens the enquiry form in a pop-up. The contact
 * details are listed in the footer's Contact column.
 */
export const CONTACT_FIELDS = [
  {
    key: "image",
    label: "Background image",
    type: "IMAGE",
    helperText: "Wide landscape render; it is darkened so the white text reads on it.",
    defaultValue: "/images/renders/hero-aerial-canal-2876.jpg",
  },
  { key: "eyebrow", label: "Small heading", type: "TEXT", defaultValue: "Reach Out To Us" },
  { key: "heading", label: "Heading", type: "TEXT", defaultValue: "Register your interest" },
  {
    key: "intro",
    label: "Text",
    type: "TEXT",
    long: true,
    defaultValue:
      "Share your details and our sales team will send prices, available units and floor plans.",
  },
  { key: "button-label", label: "Button label (opens the enquiry form)", type: "TEXT", defaultValue: "Enquire Now" },
  { key: "form-title", label: "Enquiry pop-up heading", type: "TEXT", defaultValue: "Register your interest" },
  { key: "form-eyebrow", label: "Enquiry pop-up small heading", type: "TEXT", defaultValue: "Eden House The Park" },
  {
    key: "form-intro",
    label: "Enquiry pop-up text (under the heading)",
    type: "TEXT",
    defaultValue: "Receive the brochure, floor plans and price list.",
  },
  {
    key: "form-points-title",
    label: "Enquiry pop-up side panel heading",
    type: "TEXT",
    helperText: "On the dark side panel (wide screens only), over the hero image.",
    defaultValue: "What you will receive",
  },
  {
    key: "form-points",
    label: "Enquiry pop-up side panel list",
    type: "LIST",
    itemLabel: "Point",
    itemFields: [{ key: "text", label: "Point", type: "TEXT" }],
    defaultValue: [
      { text: "The full brochure and floor plans" },
      { text: "Current availability and price list" },
      { text: "A call or WhatsApp from our sales team" },
    ],
  },
  {
    key: "details",
    label: "Contact details",
    type: "LIST",
    itemLabel: "Detail",
    helperText: "Link: tel:+97144230167 for a phone number, mailto:name@refinedubai.com for an email.",
    itemFields: [
      { key: "label", label: "Label (e.g. Telephone; read out by screen readers)", type: "TEXT" },
      { key: "value", label: "Shown as (e.g. +971 4 423 0167)", type: "TEXT" },
      { key: "href", label: "Link (tel: or mailto:)", type: "LINK" },
    ],
    defaultValue: [
      { label: "Telephone", value: "+971 4 423 0167", href: "tel:+97144230167" },
      { label: "UAE Toll Free", value: "800 Refine (800 733463)", href: "tel:800733463" },
      { label: "Email", value: "ehtp@refinedubai.com", href: "mailto:ehtp@refinedubai.com" },
    ],
  },
];
