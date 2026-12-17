import Link from "next/link";
import { cookies } from "next/headers";

import InlineText from "@/components/InlineText";
import { SubPageFrame } from "@/components/Legal/LegalPage";
import { readSections } from "@/lib/page-content";
import { plainTextValues } from "@/lib/inline-text";
import { LEAD_COOKIE_NAME } from "@/lib/lead-route";
import { safeHref } from "@/lib/safe-url";

/*
 * After the enquiry form. ?download=brochure or ?download=floor-plans adds
 * that file's download button, but only for a visitor whose enquiry was
 * delivered: /api/eden-lead sets the eh-lead cookie on success. Anyone else
 * sees the thank-you text without the file. The file links never appear on
 * the home page. Kept out of search results.
 */
const DOWNLOADS = {
  brochure: { url: "url", text: "brochure-text", label: "brochure-label" },
  "floor-plans": { url: "floor-plans-url", text: "floor-plans-text", label: "floor-plans-label" },
};

export async function generateMetadata() {
  const { thankYou } = await readSections(["thankYou"]);
  return {
    title: `${plainTextValues(thankYou).title} | Eden House The Park`,
    robots: { index: false, follow: false },
  };
}

export default async function ThankYou({ searchParams }) {
  const [{ thankYou: page, brochure }, params, jar] = await Promise.all([
    readSections(["thankYou", "brochure"]),
    searchParams,
    cookies(),
  ]);
  const wanted = DOWNLOADS[typeof params?.download === "string" ? params.download : ""];
  const unlocked = jar.get(LEAD_COOKIE_NAME)?.value === "1";
  const fileHref = wanted && unlocked ? safeHref(brochure[wanted.url], "") : "";

  return (
    <SubPageFrame>
      <main id="main" className="section about legal-main thank-you">
        <div className="container">
          <h1 className="h2"><InlineText value={page.title} /></h1>
          <p className="lead legal-body"><InlineText value={page.body} /></p>
          {fileHref && <p className="lead legal-body thank-you__file"><InlineText value={page[wanted.text]} /></p>}
          <div className="not-found__actions btn-row">
            {fileHref && (
              <a href={fileHref} className="btn btn--fill" target="_blank" rel="noopener noreferrer" download>
                <InlineText value={page[wanted.label]} inLink />
              </a>
            )}
            <Link href="/" className="btn btn--line"><InlineText value={page["home-label"]} inLink /></Link>
          </div>
        </div>
      </main>
    </SubPageFrame>
  );
}
