import Link from "next/link";

import InlineText from "@/components/InlineText";
import { SubPageFrame } from "@/components/Legal/LegalPage";
import { CHROME_SECTIONS, PageInfo } from "@/components/SiteChrome";
import { StatusRise } from "@/components/StatusPage";
import { readSections } from "@/lib/page-content";
import { plainTextValues } from "@/lib/inline-text";

// Branded 404 for any address that does not exist. Next adds noindex itself.
export async function generateMetadata() {
  const { notFound } = await readSections(["notFound"]);
  return { title: `${plainTextValues(notFound).title} | Eden House The Park` };
}

export default async function NotFound() {
  const c = await readSections(["notFound", ...CHROME_SECTIONS]);
  const page = c.notFound;

  return (
    <SubPageFrame>
      <main id="main" className="section about legal-main status not-found">
        <div className="container not-found__inner">
          <StatusRise step={0} as="p" className="eyebrow not-found__eyebrow"><InlineText value={page.eyebrow} /></StatusRise>
          <StatusRise step={1} as="h1" className="h2"><InlineText value={page.title} /></StatusRise>
          <StatusRise step={2} as="p" className="lead not-found__text"><InlineText value={page.body} /></StatusRise>
          <StatusRise step={3} className="btn-row not-found__actions">
            <Link href="/" className="btn btn--fill"><InlineText value={page["home-label"]} inLink /></Link>
            <Link href="/#contact" className="btn btn--line"><InlineText value={page["contact-label"]} inLink /></Link>
          </StatusRise>
          <StatusRise step={4}><PageInfo c={c} linksHeading={page["links-heading"]} contactHeading={page["contact-heading"]} /></StatusRise>
        </div>
      </main>
    </SubPageFrame>
  );
}
