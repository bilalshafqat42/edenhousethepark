import Link from "next/link";
import { cookies } from "next/headers";

import AutoDownload from "@/components/AutoDownload";
import InlineText from "@/components/InlineText";
import { SubPageFrame } from "@/components/Legal/LegalPage";
import { StatusRise } from "@/components/StatusPage";
import { CHROME_SECTIONS, PageInfo } from "@/components/SiteChrome";
import { bundledDownload } from "@/lib/bundled-download";
import { readSections } from "@/lib/page-content";
import { plainTextValues } from "@/lib/inline-text";
import { LEAD_COOKIE_NAME } from "@/lib/lead-route";
import { safeHref } from "@/lib/safe-url";
import { DOWNLOADS, downloadHref } from "@/lib/thank-you";

/*
 * After the enquiry form. ?download=brochure or ?download=floor-plans adds
 * that file's download button, but only for a visitor whose enquiry was
 * delivered: /api/eden-lead sets the eh-lead cookie on success. Anyone else
 * sees the thank-you text without the file. The file links never appear on
 * the home page. The download starts on its own (through
 * /api/download/<file>, which sends it as a file); the button stays as a
 * fallback. Kept out of search results.
 */
export async function generateMetadata() {
  const { thankYou } = await readSections(["thankYou"]);
  return {
    title: `${plainTextValues(thankYou).title} | Eden House The Park`,
    robots: { index: false, follow: false },
  };
}

export default async function ThankYou({ searchParams }) {
  const [c, params, jar] = await Promise.all([
    readSections(["thankYou", "brochure", ...CHROME_SECTIONS]),
    searchParams,
    cookies(),
  ]);
  const { thankYou: page, brochure } = c;
  const purpose = typeof params?.download === "string" && Object.hasOwn(DOWNLOADS, params.download) ? params.download : "";
  const wanted = purpose ? DOWNLOADS[purpose] : null;
  const unlocked = jar.get(LEAD_COOKIE_NAME)?.value === "1";
  // The panel's file, else the copy bundled with the site.
  const hasFile = wanted && unlocked && (safeHref(brochure[wanted.url], "") || (await bundledDownload(purpose)));
  const fileHref = hasFile ? downloadHref(purpose) : "";

  return (
    <SubPageFrame>
      <main id="main" className="section about legal-main status not-found thank-you">
        <div className="container not-found__inner">
          <StatusRise step={0} as="h1" className="h2"><InlineText value={page.title} /></StatusRise>
          <StatusRise step={1} as="p" className="lead not-found__text"><InlineText value={page.body} /></StatusRise>
          {fileHref && <StatusRise step={2} as="p" className="lead not-found__text thank-you__file"><InlineText value={page[wanted.text]} /></StatusRise>}
          {fileHref && <AutoDownload href={fileHref} />}
          <StatusRise step={3} as="p" className="lead not-found__text thank-you__info"><InlineText value={page.info} /></StatusRise>
          <StatusRise step={4} className="not-found__actions btn-row">
            {fileHref && (
              <a href={fileHref} className="btn btn--fill" download>
                <InlineText value={page[wanted.label]} inLink />
              </a>
            )}
            <Link href="/" className={fileHref ? "btn btn--line" : "btn btn--fill"}><InlineText value={page["home-label"]} inLink /></Link>
            {!fileHref && <Link href="/#contact" className="btn btn--line"><InlineText value={page["contact-label"]} inLink /></Link>}
          </StatusRise>
          <StatusRise step={5}><PageInfo c={c} linksHeading={page["links-heading"]} contactHeading={page["contact-heading"]} /></StatusRise>
        </div>
      </main>
    </SubPageFrame>
  );
}
