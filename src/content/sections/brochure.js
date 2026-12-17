/*
 * The two downloads behind the enquiry form: the brochure ("Download
 * Brochure" buttons) and the floor plans ("View Floor Plan Samples").
 * Neither link is in the page: a visitor sends the enquiry form first, and
 * the thank-you page then offers the file. Blank: the thank-you page shows
 * no download button.
 */
export const BROCHURE_FIELDS = [
  {
    key: "url",
    label: "Brochure PDF",
    type: "LINK",
    helperText: "Upload a PDF or paste an https:// link. Offered on the thank-you page after a \"Download Brochure\" enquiry.",
    defaultValue: "",
  },
  {
    key: "floor-plans-url",
    label: "Floor plans PDF",
    type: "LINK",
    helperText: "Upload a PDF or paste an https:// link. Offered on the thank-you page after a \"View Floor Plan Samples\" enquiry.",
    defaultValue: "",
  },
];
