import { isSupportedCountry } from "libphonenumber-js/max";

/*
 * Which country code the chat's phone step starts on.
 *
 * Order, best signal first, none of them asking the visitor for anything
 * (no geolocation prompt):
 *   1. the country of their IP address, decided on the server (see
 *      /api/visitor-country) and passed in as `ipCountry`
 *   2. the device time zone
 *   3. the region in the browser's language list (en-GB -> GB)
 *   4. the project default
 * The visitor can change the result with the quick buttons or the dropdown.
 */

/*
 * IANA time zone -> ISO country. Only zones that map to one country without
 * doubt; anything missing falls through to the language, then the default.
 */
export const TIME_ZONE_COUNTRIES = {
  "Asia/Dubai": "AE",
  "Asia/Riyadh": "SA",
  "Asia/Qatar": "QA",
  "Asia/Kuwait": "KW",
  "Asia/Bahrain": "BH",
  "Asia/Muscat": "OM",
  "Asia/Baghdad": "IQ",
  "Asia/Amman": "JO",
  "Asia/Beirut": "LB",
  "Asia/Damascus": "SY",
  "Asia/Jerusalem": "IL",
  "Asia/Tehran": "IR",
  "Asia/Karachi": "PK",
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Colombo": "LK",
  "Asia/Dhaka": "BD",
  "Asia/Kathmandu": "NP",
  "Asia/Kabul": "AF",
  "Asia/Tashkent": "UZ",
  "Asia/Almaty": "KZ",
  "Asia/Baku": "AZ",
  "Asia/Tbilisi": "GE",
  "Asia/Yerevan": "AM",
  "Asia/Bangkok": "TH",
  "Asia/Ho_Chi_Minh": "VN",
  "Asia/Jakarta": "ID",
  "Asia/Singapore": "SG",
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Manila": "PH",
  "Asia/Hong_Kong": "HK",
  "Asia/Shanghai": "CN",
  "Asia/Taipei": "TW",
  "Asia/Seoul": "KR",
  "Asia/Tokyo": "JP",
  "Europe/Moscow": "RU",
  "Europe/Kaliningrad": "RU",
  "Europe/Samara": "RU",
  "Asia/Yekaterinburg": "RU",
  "Asia/Novosibirsk": "RU",
  "Asia/Krasnoyarsk": "RU",
  "Asia/Irkutsk": "RU",
  "Asia/Vladivostok": "RU",
  "Europe/London": "GB",
  "Europe/Dublin": "IE",
  "Europe/Paris": "FR",
  "Europe/Berlin": "DE",
  "Europe/Madrid": "ES",
  "Europe/Rome": "IT",
  "Europe/Amsterdam": "NL",
  "Europe/Brussels": "BE",
  "Europe/Zurich": "CH",
  "Europe/Vienna": "AT",
  "Europe/Stockholm": "SE",
  "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK",
  "Europe/Helsinki": "FI",
  "Europe/Warsaw": "PL",
  "Europe/Prague": "CZ",
  "Europe/Lisbon": "PT",
  "Europe/Athens": "GR",
  "Europe/Istanbul": "TR",
  "Europe/Kyiv": "UA",
  "Europe/Kiev": "UA",
  "Europe/Bucharest": "RO",
  "Europe/Budapest": "HU",
  "Africa/Cairo": "EG",
  "Africa/Lagos": "NG",
  "Africa/Nairobi": "KE",
  "Africa/Johannesburg": "ZA",
  "Africa/Casablanca": "MA",
  "Africa/Algiers": "DZ",
  "Africa/Tunis": "TN",
  "Africa/Addis_Ababa": "ET",
  "Africa/Accra": "GH",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Phoenix": "US",
  "America/Los_Angeles": "US",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Mexico_City": "MX",
  "America/Sao_Paulo": "BR",
  "America/Argentina/Buenos_Aires": "AR",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Perth": "AU",
  "Pacific/Auckland": "NZ",
};

/* An upper-case ISO code libphonenumber knows, or null. Unknown codes are ignored. */
export function normaliseCountry(code) {
  if (typeof code !== "string") return null;

  const upper = code.trim().toUpperCase();

  return /^[A-Z]{2}$/.test(upper) && isSupportedCountry(upper) ? upper : null;
}

export function countryFromTimeZone(timeZone) {
  return normaliseCountry(TIME_ZONE_COUNTRIES[timeZone]);
}

/* First entry that carries a region: ["ar", "en-GB"] -> GB. */
export function countryFromLanguages(languages) {
  for (const tag of languages ?? []) {
    const match = /^[a-z]{2,3}(?:-[A-Za-z]{4})?-([A-Za-z]{2})$/i.exec(
      String(tag).trim(),
    );
    const country = match ? normaliseCountry(match[1]) : null;

    if (country) return country;
  }

  return null;
}

export function pickPhoneCountry({
  ipCountry,
  timeZone,
  languages,
  fallback = "AE",
} = {}) {
  return (
    normaliseCountry(ipCountry) ??
    countryFromTimeZone(timeZone) ??
    countryFromLanguages(languages) ??
    fallback
  );
}

/* The same, reading this device. Browser only; on the server it gives the fallback. */
export function detectPhoneCountry(ipCountry, fallback = "AE") {
  if (typeof window === "undefined") return fallback;

  let timeZone;

  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }

  return pickPhoneCountry({
    ipCountry,
    timeZone,
    languages: navigator.languages ?? [navigator.language],
    fallback,
  });
}
