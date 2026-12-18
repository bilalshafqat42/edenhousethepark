/*
 * The page title and description, and what WhatsApp, LinkedIn and others
 * show when a link is shared. The canonical address comes from SITE_URL.
 */
export const SEO_FIELDS = [
  { key: "meta-title", label: "Page title", type: "TEXT", defaultValue: "Eden House The Park | Low-rise living on the Dubai Water Canal" },
  { key: "meta-description", label: "Page description", type: "TEXT", long: true, defaultValue: "Seven low-rise buildings beside Al Safa Park, developed by H&H. Two, three and four-bedroom residences on the Dubai Water Canal." },
  {
    key: "og-title",
    label: "Share title (blank: the page title)",
    type: "TEXT",
    defaultValue: "",
  },
  {
    key: "og-description",
    label: "Share description (blank: the page description)",
    type: "TEXT",
    long: true,
    defaultValue: "",
  },
  {
    key: "og-image",
    label: "Share image",
    type: "IMAGE",
    helperText: "Optional, 1200×630px JPEG or PNG. Blank: the hero image is used. WhatsApp keeps an old preview for a while; share the link to yourself once after changing it.",
    defaultValue: "",
  },
  {
    key: "gtm-id",
    label: "Google Tag Manager container ID (optional)",
    type: "TEXT",
    helperText: "e.g. GTM-ABC1234. Blank: no tag manager. It loads only for visitors who choose Accept in the cookie bar.",
    defaultValue: "",
  },
];
