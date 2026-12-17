/*
 * Where the enquiry form goes once a lead is delivered. The brochure and
 * floor plans buttons ask for their download, which the thank-you page
 * offers only after a delivered enquiry (the eh-lead cookie).
 */
export const DOWNLOAD_PURPOSES = new Set(["brochure", "floor-plans"]);

export function thankYouHref(purpose) {
  return DOWNLOAD_PURPOSES.has(purpose) ? `/thank-you?download=${purpose}` : "/thank-you";
}
