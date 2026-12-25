"use client";

/*
 * Lead attribution for the chat widget (Eden House The Park chat): the UTM
 * parameters, advertising click IDs and landing page of this browser session,
 * sent with each chat enquiry so the sales team can see where it came from.
 */

export const TRACKING_STORAGE_KEY = "eh_campaign_tracking";

export const initialTrackingData = {
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
  utm_referrer: "",
  page_url: "",
  landing_page_url: "",
  gclid: "",
  fbclid: "",
  msclkid: "",
};

const CAMPAIGN_PARAMETER_NAMES = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_referrer",
  "gclid",
  "fbclid",
  "msclkid",
];

const parseStoredTrackingData = (storedValue) => {
  if (!storedValue) {
    return null;
  }

  try {
    return JSON.parse(storedValue);
  } catch {
    return null;
  }
};

/*
 * sessionStorage throws, rather than returning null, when site data is
 * blocked or the quota is gone. Attribution is a nice-to-have on a lead,
 * never a reason for the form to break, so every access is guarded and a
 * failure simply means "nothing stored".
 */
function readStored() {
  try {
    return parseStoredTrackingData(
      window.sessionStorage.getItem(TRACKING_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

function writeStored(value) {
  try {
    window.sessionStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Not stored: this page's own values are still returned to the caller.
  }
}

/*
 * Captures UTM parameters and advertising click IDs from the current URL,
 * merges them with what this browser session has already stored, saves
 * the result and returns it.
 *
 * - First page of the session: this page's values.
 * - A new tagged URL later in the session: the new campaign values, but
 *   the original landing page is kept.
 * - An untagged page: the stored campaign values, with page_url updated
 *   to where the form is being completed.
 *
 * Client only: it reads window.location and sessionStorage.
 */
export function captureCampaignTracking() {
  if (typeof window === "undefined") {
    return initialTrackingData;
  }

  const searchParams = new URL(window.location.href).searchParams;
  const storedTrackingData = readStored();

  const hasNewCampaignParameters = CAMPAIGN_PARAMETER_NAMES.some(
    (parameterName) => searchParams.has(parameterName),
  );

  const currentPageTracking = {
    utm_source: searchParams.get("utm_source") || "",
    utm_medium: searchParams.get("utm_medium") || "",
    utm_campaign: searchParams.get("utm_campaign") || "",
    utm_content: searchParams.get("utm_content") || "",
    utm_term: searchParams.get("utm_term") || "",

    utm_referrer: searchParams.get("utm_referrer") || document.referrer || "",

    page_url: window.location.href,
    landing_page_url: window.location.href,

    gclid: searchParams.get("gclid") || "",
    fbclid: searchParams.get("fbclid") || "",
    msclkid: searchParams.get("msclkid") || "",
  };

  let finalTrackingData;

  if (!storedTrackingData) {
    finalTrackingData = currentPageTracking;
  } else if (hasNewCampaignParameters) {
    finalTrackingData = {
      ...storedTrackingData,
      ...currentPageTracking,

      landing_page_url:
        storedTrackingData.landing_page_url ||
        currentPageTracking.landing_page_url,

      utm_referrer:
        currentPageTracking.utm_referrer || storedTrackingData.utm_referrer,
    };
  } else {
    finalTrackingData = {
      ...storedTrackingData,
      page_url: window.location.href,
    };
  }

  writeStored(finalTrackingData);

  return finalTrackingData;
}

/* The attribution fields of a lead payload, in the order the API reads them. */
export function trackingFields(trackingData) {
  return Object.fromEntries(
    Object.keys(initialTrackingData).map((key) => [
      key,
      trackingData?.[key] || "",
    ]),
  );
}
