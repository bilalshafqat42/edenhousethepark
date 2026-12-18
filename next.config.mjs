const isDev = process.env.NODE_ENV !== "production";

/*
 * Hosts allowed to serve images: the admin panel's media host. Read at BUILD
 * time (a change needs a rebuild). Defaults to media.refinedubai.com so a
 * missing variable cannot break the page the moment an editor uploads an
 * image; src/lib/safe-url.js uses the same default.
 */
const imageHosts = (process.env.IMAGE_HOSTS ?? "media.refinedubai.com")
  .split(",")
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

/*
 * Cloudflare Image Resizing instead of Next's own optimiser (the container
 * then never encodes an image). Only where Cloudflare serves the site with
 * Image Resizing on: true on refinedubai.com addresses, false elsewhere and
 * locally. AVIF and SVG are passed through (src/lib/cloudflare-image.js).
 */
const cloudflareImageResizing = process.env.CLOUDFLARE_IMAGE_RESIZING === "true";

// Staging is any stg- address (the panel's own rule); see src/lib/staging.js.
const STAGING_HOST = /^stg-/i;
function siteUrlIsStaging() {
  try {
    const raw = process.env.SITE_URL?.trim() ?? "";
    return raw !== "" && STAGING_HOST.test(new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname);
  } catch {
    return false;
  }
}

/*
 * Content-Security-Policy, matched to what the page really loads:
 * - its own scripts, styles, fonts and images ('self'); 'unsafe-inline' for
 *   scripts and styles because Next's hydration and mapbox-gl need it
 *   without a per-request nonce (a nonce would end static rendering);
 * - Mapbox: styles, tiles, sprites and glyphs from api.mapbox.com,
 *   telemetry to events.mapbox.com, tile workers from blob: URLs;
 * - the panel's media host for images.
 * - Google Tag Manager and GA4 hosts, used only when a GTM container ID
 *   is set (panel or NEXT_PUBLIC_GTM_ID) AND the visitor accepted cookies
 *   (src/components/GoogleTagManager.js). The ID can be set in the panel
 *   without a rebuild, so the hosts are always listed; with no ID no
 *   script from them is ever added to the page.
 */
const GOOGLE_TAG_SCRIPTS = "https://www.googletagmanager.com";
const GOOGLE_TAG_DATA = "https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${GOOGLE_TAG_SCRIPTS}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://api.mapbox.com ${GOOGLE_TAG_DATA}${imageHosts.map((host) => ` https://${host}`).join("")}`,
  "font-src 'self' data:",
  `connect-src 'self' https://api.mapbox.com https://events.mapbox.com ${GOOGLE_TAG_DATA}`,
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  // Production only: on plain-http localhost Safari would upgrade every asset to https.
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Older browsers; frame-ancestors above covers modern ones.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()" },
  // HTTPS only, for two years. Ignored on plain-HTTP localhost.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const NOINDEX = { key: "X-Robots-Tag", value: "noindex, nofollow" };

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Do not advertise the framework.
  poweredByHeader: false,

  headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Staging is never indexed: by the address a request came to...
      { source: "/:path*", has: [{ type: "host", value: "stg-.*" }], headers: [NOINDEX] },
      // ...and on any onrender.com address, which is never the public site.
      { source: "/:path*", has: [{ type: "host", value: ".*\\.onrender\\.com" }], headers: [NOINDEX] },
      // ...and by the deployment's own SITE_URL (covers its onrender.com address too).
      ...(siteUrlIsStaging() ? [{ source: "/:path*", headers: [NOINDEX] }] : []),
      // Lead and admin endpoints are never cached by a CDN.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      // Fonts never change under the same name: keep them for a year.
      { source: "/webfonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Built-in images, logos and icons: a week, then refreshed in the
      // background. Panel uploads live on their own addresses, so a new
      // upload still shows straight away.
      ...["/images/:path*", "/logo/:path*", "/icons/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      })),
    ];
  },

  images: {
    ...(cloudflareImageResizing ? { loader: "custom", loaderFile: "./src/lib/cloudflare-image-loader.js" } : {}),
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })),
    // 90: renders keep their fine detail (75 softened them); AVIF keeps it light
    qualities: [90],
    // Next's standard widths plus 1440 and 1600, so common laptop screens get
    // an image close to their size rather than the 1920 one
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1600, 1920, 2048, 3840],
    formats: ["image/webp"],
  },
};

export default nextConfig;
