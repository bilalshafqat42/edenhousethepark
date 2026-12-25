import { parsePhoneNumberFromString } from "libphonenumber-js/max";

/*
 * A valid number that is a mobile, or one whose country's numbering plan
 * does not let libphonenumber tell mobile from landline with certainty.
 * The ambiguous case is allowed rather than rejecting valid numbers.
 *
 * Its own module so the full ("max") metadata, which is needed to tell a
 * mobile from a landline, is only downloaded when a form is submitted; see
 * checkMobileNumber in campaignTracking.js.
 */
export function isMobileNumber(phone) {
  const parsed = parsePhoneNumberFromString(phone || "");

  if (!parsed || !parsed.isValid()) {
    return false;
  }

  const numberType = parsed.getType();

  return numberType === "MOBILE" || numberType === "FIXED_LINE_OR_MOBILE";
}

/*
 * The international (E.164) form of a number typed in its national form
 * after a calling code is picked, e.g. "+971" and "050 123 4567" give
 * "+971501234567": the trunk 0 a visitor types out of habit is dropped, as
 * the country's numbering plan says. Null when the result is not a valid
 * number for that calling code.
 */
export function toInternational(callingCode, national, iso) {
  const digits = String(national || "").replace(/[^\d]/g, "");
  if (!digits) return null;
  const candidates = [
    iso ? parsePhoneNumberFromString(digits, iso) : null,
    parsePhoneNumberFromString(`${callingCode}${digits}`),
  ];
  for (const parsed of candidates) {
    if (parsed?.isValid() && `+${parsed.countryCallingCode}` === callingCode) return parsed.number;
  }
  return null;
}
