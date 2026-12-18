/*
 * About the developer: H&H logo, heading and brochure button on the left,
 * the text on the right.
 * The built-in H&H logo is used until one is uploaded in the panel.
 */
export const ABOUT_FIELDS = [
  {
    key: "logo",
    label: "Developer logo (optional)",
    type: "IMAGE",
    helperText: "SVG preferred, or a transparent PNG. Shown 45px tall. Leave blank to use the built-in H&H logo.",
    defaultValue: "/images/partners/hh.svg",
  },
  { key: "eyebrow", label: "Small heading (optional)", type: "TEXT", defaultValue: "" },
  { key: "heading", label: "Heading", type: "TEXT", defaultValue: "About H&H" },
  { key: "brochure-label", label: "Brochure button label", type: "TEXT", defaultValue: "Download Brochure" },
  {
    key: "paragraphs",
    label: "Paragraphs",
    type: "LIST",
    itemLabel: "Paragraph",
    itemFields: [{ key: "text", label: "Paragraph", type: "TEXT", multiline: true }],
    defaultValue: [
      {
        text: "Established in Dubai in 2007, H&H is a developer and asset manager. Its portfolio includes projects with Four Seasons, Aman and Rosewood, alongside its own residential hospitality brand, Eden House.",
      },
    ],
  },
];
