// The page a visitor lands on after sending the enquiry form (/thank-you).
export const THANK_YOU_FIELDS = [
  { key: "title", label: "Heading", type: "TEXT", defaultValue: "Thank You" },
  {
    key: "body",
    label: "Text",
    type: "TEXT",
    long: true,
    defaultValue: "Thank you for your interest in Eden House The Park. A member of our team will be in touch with you shortly.",
  },
  {
    key: "brochure-text",
    label: "Text above the brochure download",
    type: "TEXT",
    defaultValue: "Your brochure is downloading. If it does not start, use the button below.",
  },
  { key: "brochure-label", label: "Brochure download button", type: "TEXT", defaultValue: "Download Brochure" },
  {
    key: "floor-plans-text",
    label: "Text above the floor plans download",
    type: "TEXT",
    defaultValue: "Your floor plans are downloading. If they do not start, use the button below.",
  },
  { key: "floor-plans-label", label: "Floor plans download button", type: "TEXT", defaultValue: "Download Floor Plans" },
  { key: "home-label", label: "Button label (back to the home page)", type: "TEXT", defaultValue: "Back To The Home Page" },
];
