/*
 * Where the enquiry form goes once a lead is delivered. The brochure and
 * floor plans buttons ask for their download, which the thank-you page
 * offers only after a delivered enquiry (the eh-lead cookie).
 */
export const DOWNLOAD_PURPOSES = new Set(["brochure", "floor-plans"]);

export function thankYouHref(purpose) {
  return DOWNLOAD_PURPOSES.has(purpose) ? `/thank-you?download=${purpose}` : "/thank-you";
}

// Which brochure-section fields hold each download, and its thank-you texts.
export const DOWNLOADS = {
  brochure: { url: "url", text: "brochure-text", label: "brochure-label", name: "Eden-House-The-Park-Brochure" },
  "floor-plans": { url: "floor-plans-url", text: "floor-plans-text", label: "floor-plans-label", name: "Eden-House-The-Park-Floor-Plans" },
};

// The same-site address that sends the file as a download (see
// src/app/api/download/[file]/route.js).
export function downloadHref(purpose) {
  return DOWNLOAD_PURPOSES.has(purpose) ? `/api/download/${purpose}` : "";
}

/*
 * Where the server may fetch a download from: a path on this site, or an
 * https address on one of the allowed media hosts (IMAGE_HOSTS). Anything
 * else returns null, so a panel value can never make the server fetch an
 * arbitrary address.
 */
export function downloadSource(value, siteUrl, hosts) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  try {
    if (raw.startsWith("/") && !raw.startsWith("//")) return new URL(raw, siteUrl);
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const name = url.hostname.toLowerCase();
    const ok = hosts.some((host) =>
      host.startsWith("*.") ? name.endsWith(host.slice(1)) && name.length > host.length - 1 : name === host,
    );
    return ok ? url : null;
  } catch {
    return null;
  }
}

// "Eden-House-The-Park-Brochure.pdf": the file's own extension, else .pdf.
export function downloadFilename(purpose, sourceUrl) {
  const base = DOWNLOADS[purpose]?.name ?? "Eden-House-The-Park";
  const ext = /\.([a-z0-9]{2,5})$/i.exec(sourceUrl?.pathname ?? "")?.[1]?.toLowerCase() ?? "pdf";
  return `${base}.${ext}`;
}
