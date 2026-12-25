/*
 * Privacy Policy and Terms & Conditions. The default body is a neutral
 * holding notice, not legal text: replace it with copy reviewed by Refine's
 * legal counsel (covering the contact form, the chat, cookies and UAE PDPL
 * rights) before launch.
 */
export const NOTICE =
  '<p>This page is being updated. For any questions, contact us at <a href="mailto:ehtp@refinedubai.com">ehtp@refinedubai.com</a>.</p>';

/*
 * General legal pages (December 2026): Terms of use, Cookie policy and
 * Disclaimer in general wording, editable in the admin panel (Legal).
 * Not reviewed by legal counsel.
 */
export const TERMS_BODY = [
  "<p>Last updated: December 2026</p>",
  "<p>These terms of use apply to the Eden House The Park website (the \"website\"). By using the website you accept these terms. If you do not accept them, please do not use the website.</p>",
  "<h2>1. Who we are</h2>",
  "<p>The website is operated by Refine Project Management (\"Refine\", \"we\", \"us\"), the sales partner for Eden House The Park, a development by H&amp;H in Dubai, United Arab Emirates.</p>",
  "<h2>2. Using the website</h2>",
  "<p>You may use the website for your own personal, non-commercial information. You must not misuse it, for example by trying to gain unauthorised access, introducing malicious code, collecting data from it by automated means, or interfering with how it works.</p>",
  "<h2>3. Project information</h2>",
  "<p>The information on the website, including images, renders, floor plans, sizes, specifications, amenities, payment plans and completion dates, is for general information only. It may change without notice and does not form part of any offer or contract. Please read our <a href=\"/disclaimer\">Disclaimer</a>.</p>",
  "<h2>4. Enquiries</h2>",
  "<p>When you send an enquiry through the form or the chat, you agree that we may contact you about Eden House The Park by phone, email or messaging. You must give accurate details and only submit your own information. How we handle your information is explained in our <a href=\"/privacy\">Privacy policy</a>.</p>",
  "<h2>5. Intellectual property</h2>",
  "<p>The content of the website, including text, images, renders, logos and names, belongs to Refine, H&amp;H or their partners and licensors. You may not copy, reproduce or use it for commercial purposes without written permission.</p>",
  "<h2>6. Links to other websites</h2>",
  "<p>The website may link to websites run by others. We are not responsible for their content, availability or privacy practices.</p>",
  "<h2>7. Availability and liability</h2>",
  "<p>We aim to keep the website available and accurate, but we do not guarantee that it will be uninterrupted, error-free or complete. To the extent permitted by law, we are not liable for any loss arising from your use of the website or your reliance on its content.</p>",
  "<h2>8. Changes to these terms</h2>",
  "<p>We may update these terms from time to time. The version on this page applies from the date shown above.</p>",
  "<h2>9. Governing law</h2>",
  "<p>These terms are governed by the laws of the Emirate of Dubai and the federal laws of the United Arab Emirates, and the courts of Dubai have jurisdiction.</p>",
  "<h2>10. Contact us</h2>",
  "<p>For any questions about these terms, contact us at <a href=\"mailto:ehtp@refinedubai.com\">ehtp@refinedubai.com</a>.</p>",
].join("");

export const COOKIE_POLICY_BODY = [
  "<p>Last updated: December 2026</p>",
  "<p>This page explains what the Eden House The Park website stores in your browser and how you can change your choice.</p>",
  "<h2>What we store</h2>",
  "<p><strong>Essential.</strong> Your cookie choice, so you are not asked again on every page. Small notes that keep the site working smoothly during your visit, for example that the opening animation or the chat preview has already been shown. After you send an enquiry, a cookie that lets you download the brochure or floor plans for one day. These cannot be switched off, because the site needs them to work as expected.</p>",
  "<p><strong>Campaign attribution.</strong> If you arrived from an advertisement or a campaign link, we keep a note of which one for the duration of your visit, so that an enquiry can be credited to it. It is not used to build a profile of you.</p>",
  "<p><strong>Analytics and advertising.</strong> Only if you choose \"Accept\", we load Google Tag Manager, which may set Google Analytics and advertising cookies to help us understand how the website is used and how our campaigns perform. If you reject non-essential cookies, these are not loaded and any that were set earlier are removed.</p>",
  "<h2>Changing your mind</h2>",
  "<p>You can change your choice at any time with the \"Manage cookies\" button below or the link in the footer. You can also delete stored data in your browser settings.</p>",
  "<h2>Your rights</h2>",
  "<p>Under the UAE Personal Data Protection Law you may ask what we hold about you, ask for it to be corrected, or ask for it to be deleted. Write to <a href=\"mailto:ehtp@refinedubai.com\">ehtp@refinedubai.com</a> and see our <a href=\"/privacy\">Privacy policy</a> for details.</p>",
].join("");

export const DISCLAIMER_BODY = [
  "<p>Last updated: December 2026</p>",
  "<p>The information on the Eden House The Park website is provided for general information only. It does not form part of any offer, contract or warranty.</p>",
  "<h2>Images and renders</h2>",
  "<p>Images, renders, videos and illustrations are artist impressions for indication only. They may show furniture, finishes, landscaping and views that are not included or that may differ from the completed development.</p>",
  "<h2>Floor plans, sizes and specifications</h2>",
  "<p>Floor plans, unit sizes, specifications, materials and amenities are indicative and may change during design and construction. Areas are approximate. Please refer to the sale and purchase agreement for the final details.</p>",
  "<h2>Prices, payment plans and dates</h2>",
  "<p>Availability, prices, payment plans and expected completion dates are subject to change without notice. Please confirm the current details with our sales team before making any decision.</p>",
  "<h2>Location and travel times</h2>",
  "<p>Distances and travel times are approximate and depend on route, traffic and time of day.</p>",
  "<h2>No advice</h2>",
  "<p>Nothing on the website is financial, legal, tax or investment advice. Please take independent professional advice before buying property.</p>",
  "<h2>Contact us</h2>",
  "<p>For the latest information, contact us at <a href=\"mailto:ehtp@refinedubai.com\">ehtp@refinedubai.com</a>.</p>",
].join("");

const legalFields = (title, description, body = NOTICE) => [
  { key: "title", label: "Title", type: "TEXT", defaultValue: title },
  { key: "meta-description", label: "Page description (search engines)", type: "TEXT", defaultValue: description },
  { key: "body", label: "Body", type: "RICHTEXT", helperText: "Must be reviewed by Refine's legal counsel before launch.", defaultValue: body },
];

export const PRIVACY_FIELDS = legalFields("Privacy policy", "Privacy Policy for Eden House The Park.");
export const TERMS_FIELDS = legalFields("Terms of use", "Terms of use for the Eden House The Park website.", TERMS_BODY);
export const COOKIE_POLICY_FIELDS = legalFields("Cookie policy", "What the Eden House The Park website stores in your browser.", COOKIE_POLICY_BODY);
export const DISCLAIMER_FIELDS = legalFields("Disclaimer", "Disclaimer for the Eden House The Park website.", DISCLAIMER_BODY);
