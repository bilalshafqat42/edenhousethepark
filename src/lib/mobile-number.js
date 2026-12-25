/*
 * Whether `phone` is a usable mobile number (see src/lib/phone-check.js).
 * Async on purpose: the phone metadata is not in the first load. PhoneField
 * preloads it as the field comes into view, so this is normally instant.
 */
export async function checkMobileNumber(phone) {
  try {
    const { isMobileNumber } = await import("@/lib/phone-check");
    return isMobileNumber(phone);
  } catch {
    // The metadata failed to download. Fall back to the basic
    // international shape rather than leaving Continue doing nothing.
    return /^\+[1-9]\d{7,14}$/.test(String(phone || "").replace(/[\s-]/g, ""));
  }
}

/*
 * The contact form's number in international form (see toInternational in
 * src/lib/phone-check.js), or null when it is not a valid number. If the
 * metadata cannot be downloaded, the old shape is kept, minus a trunk 0.
 */
export async function internationalNumber(callingCode, national, iso) {
  try {
    const { toInternational } = await import("@/lib/phone-check");
    return toInternational(callingCode, national, iso);
  } catch {
    const digits = String(national || "").replace(/[^\d]/g, "").replace(/^0+/, "");
    const phone = `${callingCode}${digits}`;
    return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
  }
}
