import { normaliseCountry } from "@/lib/phone-country";

/*
 * The visitor's country for the chat's phone step, from the CF-IPCountry
 * header Cloudflare adds to every request. Nothing about the visitor is sent
 * anywhere else (no third-party IP lookup). "XX" (unknown) and "T1" (Tor) are
 * not countries; without the header (local development) the answer is null
 * and the chat uses the device time zone and language instead.
 */
export function headerCountry(requestHeaders) {
  return normaliseCountry(requestHeaders?.get?.("cf-ipcountry") ?? null);
}
