// The first screen: full-width render below the header, centred headline, call to action.
// Used whenever the panel's hero image is blank, by the page and the link preview alike.
export const HERO_IMAGE_FALLBACK = "/images/renders/hero-aerial-canal-2876.jpg";

export const HERO_FIELDS = [
  { key: "image", label: "Background image", type: "IMAGE", helperText: "Landscape, at least 2400px wide.", defaultValue: HERO_IMAGE_FALLBACK },
  {
    key: "image-alt",
    label: "Background image description (alt text)",
    type: "TEXT",
    defaultValue: "Aerial view of the Eden House The Park buildings along the Dubai Water Canal",
  },
  {
    key: "title",
    label: "Headline",
    type: "TEXT",
    helperText: "Type <br> where the second line should start.",
    defaultValue: "Living inside a park,<br>on the Dubai Water Canal",
  },
  { key: "body", label: "Text under the headline", type: "TEXT", defaultValue: "Seven low-rise buildings beside Al Safa Park, developed by H&H" },
  { key: "cta-label", label: "Button label", type: "TEXT", defaultValue: "Get Prices & Floor Plans" },
  { key: "cta-href", label: "Button link", type: "LINK", defaultValue: "#floor-plans" },
];
