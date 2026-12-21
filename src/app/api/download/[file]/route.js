import { createReadStream } from "node:fs";
import { Readable } from "node:stream";

import { bundledDownload } from "@/lib/bundled-download";
import { readSection } from "@/lib/page-content";
import { LEAD_COOKIE_NAME } from "@/lib/lead-route";
import { imageHosts } from "@/lib/safe-url";
import { getSiteUrl } from "@/lib/site-url";
import { DOWNLOADS, downloadFilename, downloadSource } from "@/lib/thank-you";

/*
 * GET /api/download/brochure and /api/download/floor-plans: sends the PDF set
 * in the panel as a file download (not opened in a tab), so the thank-you
 * page can start it on its own. Only for a visitor whose enquiry was
 * delivered (the eh-lead cookie); anyone else is sent to the enquiry form.
 * The file is fetched from this site or an allowed media host only. With no
 * file in the panel, the copy bundled with the site (/downloads) is sent.
 */
export const dynamic = "force-dynamic";

const NO_INDEX = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET(request, { params }) {
  const { file } = await params;
  const wanted = DOWNLOADS[file];
  if (!wanted || !Object.hasOwn(DOWNLOADS, file)) {
    return new Response("Not found", { status: 404, headers: NO_INDEX });
  }
  if (request.cookies.get(LEAD_COOKIE_NAME)?.value !== "1") {
    return new Response(null, { status: 303, headers: { ...NO_INDEX, Location: "/#contact" } });
  }

  const brochure = await readSection("brochure");
  const source = downloadSource(brochure[wanted.url], getSiteUrl(), imageHosts());
  if (!source) {
    const bundled = await bundledDownload(file);
    if (!bundled) return new Response("This file is not available yet.", { status: 404, headers: NO_INDEX });
    return new Response(Readable.toWeb(createReadStream(bundled.path)), {
      status: 200,
      headers: {
        ...NO_INDEX,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${downloadFilename(file, null)}"`,
        "Content-Length": String(bundled.size),
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  let upstream;
  try {
    upstream = await fetch(source, { redirect: "error", signal: AbortSignal.timeout(20_000), cache: "no-store" });
  } catch (error) {
    console.error(`Download ${file}: could not fetch the file (${error?.name ?? "error"}).`);
    return new Response("The file could not be fetched. Please try again.", { status: 502, headers: NO_INDEX });
  }
  if (!upstream.ok || !upstream.body) {
    console.error(`Download ${file}: the file host answered ${upstream.status}.`);
    return new Response("The file could not be fetched. Please try again.", { status: 502, headers: NO_INDEX });
  }

  const type = upstream.headers.get("content-type") ?? "";
  const headers = {
    ...NO_INDEX,
    "Content-Type": /^application\/pdf\b/i.test(type) ? "application/pdf" : "application/octet-stream",
    "Content-Disposition": `attachment; filename="${downloadFilename(file, source)}"`,
    "X-Content-Type-Options": "nosniff",
  };
  const length = upstream.headers.get("content-length");
  if (length && /^\d+$/.test(length)) headers["Content-Length"] = length;
  return new Response(upstream.body, { status: 200, headers });
}
