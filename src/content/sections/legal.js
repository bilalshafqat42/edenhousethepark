/*
 * Privacy Policy and Terms & Conditions. The default body is a neutral
 * holding notice, not legal text: replace it with copy reviewed by Refine's
 * legal counsel (covering the contact form, the chat, cookies and UAE PDPL
 * rights) before launch.
 */
export const NOTICE =
  '<p>This page is being updated. For any questions, contact us at <a href="mailto:ehtp@refinedubai.com">ehtp@refinedubai.com</a>.</p>';

/*
 * Dummy Terms of use (December 2026): a layout placeholder only, so the page
 * has its final shape. Every section is marked as placeholder text and none
 * of it is legal wording. Replace it in the admin panel (Legal > Terms) with
 * the text from Refine's legal counsel before launch.
 */
export const TERMS_DUMMY = [
  '<p><strong>Draft for review. This page holds placeholder text only and is not the final Terms of use.</strong></p>',
  '<p>Last updated: [Date]</p>',
  '<h2>1. About these terms</h2>',
  '<p>[Placeholder] These terms explain how you may use the Eden House The Park website, operated by [Company legal name], [Trade licence number], [Registered address], Dubai, United Arab Emirates.</p>',
  '<h2>2. Using this website</h2>',
  '<p>[Placeholder] What visitors may and may not do on this website.</p>',
  '<h2>3. Project information</h2>',
  '<p>[Placeholder] How images, renders, floor plans, sizes, payment plans and timelines shown on this website are to be read, and that they may change.</p>',
  '<h2>4. Enquiries and personal data</h2>',
  '<p>[Placeholder] How enquiries sent through the form and the chat are handled. See our <a href="/privacy">Privacy policy</a>.</p>',
  '<h2>5. Intellectual property</h2>',
  '<p>[Placeholder] Who owns the content, names, logos and images on this website.</p>',
  '<h2>6. Links to other websites</h2>',
  '<p>[Placeholder] Responsibility for third-party websites linked from this website.</p>',
  '<h2>7. Liability</h2>',
  '<p>[Placeholder] To be written by legal counsel.</p>',
  '<h2>8. Changes to these terms</h2>',
  '<p>[Placeholder] How and when these terms may be updated.</p>',
  '<h2>9. Governing law</h2>',
  '<p>[Placeholder] To be written by legal counsel.</p>',
  '<h2>10. Contact us</h2>',
  '<p>For any questions, contact us at <a href="mailto:ehtp@refinedubai.com">ehtp@refinedubai.com</a>.</p>',
].join("");

const legalFields = (title, description, body = NOTICE) => [
  { key: "title", label: "Title", type: "TEXT", defaultValue: title },
  { key: "meta-description", label: "Page description (search engines)", type: "TEXT", defaultValue: description },
  { key: "body", label: "Body", type: "RICHTEXT", helperText: "Must be reviewed by Refine's legal counsel before launch.", defaultValue: body },
];

export const PRIVACY_FIELDS = legalFields("Privacy policy", "Privacy Policy for Eden House The Park.");
export const TERMS_FIELDS = legalFields("Terms & conditions", "Terms and conditions for Eden House The Park.", TERMS_DUMMY);
