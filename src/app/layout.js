import "./globals.css";
import { HERO_IMAGE_FALLBACK } from "@/content/sections/hero";
import { readSections } from "@/lib/page-content";
import { plainTextValues } from "@/lib/inline-text";
import { safeImageSrc } from "@/lib/safe-url";
import { getSiteUrl } from "@/lib/site-url";
import { shareImage } from "@/lib/share-image";
import { isStagingSite } from "@/lib/staging";
import { isIndexable } from "@/lib/robots-rules";
import { COOKIE_BAR_BOOT_SCRIPT } from "@/lib/consent";
import { LOADER_BOOT_SCRIPT } from "@/lib/loader";
import { gtmId } from "@/lib/gtm";
import GoogleTagManager from "@/components/GoogleTagManager";
import EdenHouseLoader from "@/components/Loader/EdenHouseLoader";

// Brand fonts are declared by name in globals.css (@font-face). These are the
// faces the first screen needs (hero headline and figures in Ivy Presto
// Regular, hero text and buttons in Beausite Regular, nav in Beausite Light),
// so the browser fetches them before it reads the stylesheet.
const PRELOAD_FONTS = [
  "/webfonts/IvyPrestoDisplay-Regular.woff2",
  "/webfonts/BeausiteClassicWeb-Regular.woff2",
  "/webfonts/BeausiteClassicWeb-Light.woff2",
];

// The panel's Favicon field defaults to /favicon.ico. While it is left at that,
// the built-in Eden House icons are used: a light tile for light browser
// themes and a dark tile for dark ones, the .ico for older browsers and a PNG
// for the iPhone home screen.
const DEFAULT_FAVICON = "/favicon.ico";
// Earlier panel uploads replaced by the built-in pair: a wide logo file that
// showed as a smudge in the browser tab. Uploading a new favicon still wins.
const RETIRED_FAVICONS = ["acba079997e656c49a2150bec92d2392"];
const BUILT_IN_ICONS = {
  icon: [
    { url: "/favicon.ico", sizes: "any" },
    { url: "/icons/favicon-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
    { url: "/icons/favicon-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
  ],
  shortcut: "/favicon.ico",
  apple: "/icons/apple-touch-icon.png",
};

/*
 * Title, description, share card, canonical address and favicon, from the
 * panel's SEO & Sharing and Logo & Favicon sections (plain text: meta tags
 * cannot hold formatting). The staging site (stg- address) always carries
 * noindex, nofollow, whatever the panel says.
 */
export async function generateMetadata() {
  const { seo: rawSeo, appearance, hero, robots } = await readSections(["seo", "appearance", "hero", "robots"]);
  const seo = plainTextValues(rawSeo);
  const siteUrl = getSiteUrl();
  const title = seo["meta-title"];
  const description = seo["meta-description"];
  const ogImage = shareImage({
    shareSrc: safeImageSrc(seo["og-image"], ""),
    heroSrc: safeImageSrc(hero.image, HERO_IMAGE_FALLBACK),
    resize: process.env.CLOUDFLARE_IMAGE_RESIZING === "true",
  });
  const uploaded = safeImageSrc(appearance.favicon, DEFAULT_FAVICON);
  const favicon = RETIRED_FAVICONS.some((id) => uploaded.includes(id)) ? DEFAULT_FAVICON : uploaded;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      title: seo["og-title"] || title,
      description: seo["og-description"] || description,
      ...(ogImage ? { images: [{ ...ogImage, alt: seo["og-title"] || title }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: seo["og-title"] || title,
      description: seo["og-description"] || description,
      ...(ogImage ? { images: [ogImage.url] } : {}),
    },
    // Always set here: an app/favicon.ico file would override the panel's
    // favicon (file-based metadata wins), so the built-in icon lives in public/.
    // An SVG is labelled as one, and is not offered as the iPhone home-screen
    // icon (iOS needs a PNG there).
    icons: favicon === DEFAULT_FAVICON
      ? BUILT_IN_ICONS
      : /\.svg(\?|$)/i.test(favicon)
        ? { icon: [{ url: favicon, type: "image/svg+xml" }], shortcut: favicon }
        : { icon: favicon, shortcut: favicon, apple: favicon },
    // Every page carries noindex until the panel's "Allow search engines"
    // toggle is on (and never on staging). robots.txt alone is not enough:
    // Cloudflare's managed robots.txt adds its own "Allow: /" for all bots.
    ...(isIndexable({ allowIndexing: String(robots["allow-indexing"]) === "true", staging: isStagingSite() })
      ? {}
      : { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } } }),
  };
}

export default async function RootLayout({ children }) {
  const { seo } = await readSections(["seo"]);
  const tagManagerId = gtmId(plainTextValues(seo)["gtm-id"]);
  return (
    // suppressHydrationWarning: the boot script below may add a class to <html> before React loads
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: COOKIE_BAR_BOOT_SCRIPT + LOADER_BOOT_SCRIPT }} />
        {PRELOAD_FONTS.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body>
        <EdenHouseLoader />
        {children}
        {tagManagerId && <GoogleTagManager id={tagManagerId} />}
      </body>
    </html>
  );
}
