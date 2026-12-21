import { stat } from "node:fs/promises";
import path from "node:path";

/*
 * Downloads that ship with the site, used when the panel has no file for
 * them. They live in /downloads (not /public), so the only way to get one
 * is /api/download/<file> after a delivered enquiry. Server only.
 * Paths are written out in full so the build traces just these files.
 */
export const BUNDLED_DOWNLOADS = Object.freeze(["brochure"]);

// { path, size } of the bundled file for this purpose, or null.
export async function bundledDownload(purpose) {
  if (purpose !== "brochure") return null;
  const file = path.join(process.cwd(), "downloads", "eden-house-the-park-brochure.pdf");
  try {
    const info = await stat(file);
    return info.isFile() && info.size > 0 ? { path: file, size: info.size } : null;
  } catch {
    return null;
  }
}
