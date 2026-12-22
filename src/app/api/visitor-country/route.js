import { getClientIp } from "@/lib/client-ip";
import { checkRateLimit } from "@/lib/rate-limit";
import { headerCountry } from "@/lib/visitor-country";

/*
 * The visitor's country, for the chat's phone step: only a two-letter code,
 * or null. It is a default the visitor can change, so a wrong or forged
 * value costs nothing. Same origin, so the Content-Security-Policy needs no
 * new connect-src.
 */
const COUNTRY_RATE_LIMIT = { limit: 60, windowMs: 10 * 60 * 1000 };
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`visitor-country:${ip}`, COUNTRY_RATE_LIMIT);

  if (!limit.allowed) {
    return Response.json({ country: null }, { status: 429, headers: NO_STORE });
  }

  return Response.json({ country: headerCountry(request.headers) }, { headers: NO_STORE });
}
