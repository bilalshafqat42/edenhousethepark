
import CookieNotice from "@/components/CookieNotice";
import InlineText from "@/components/InlineText";
import { CHROME_SECTIONS, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { readSections } from "@/lib/page-content";
import { plainTextValues } from "@/lib/inline-text";
import { sanitizeRichText } from "@/lib/sanitize-rich-text";

/*
 * /privacy and /terms: the panel's RICHTEXT body (sanitised again here, on
 * the server) in the site's own type styles, the h2 heading and body text
 * of the About section. .legal-body in globals.css only gives lists and
 * headings inside the text their markers and spacing.
 */
export async function legalMetadata(slug, path) {
  const { [slug]: raw } = await readSections([slug]);
  const content = plainTextValues(raw);
  return {
    title: `${content.title} | Eden House The Park`,
    description: content["meta-description"],
    alternates: { canonical: path },
  };
}

/*
 * The frame shared by Privacy, Terms, Thank you and the 404 page: the same
 * header and footer as the home page (src/components/SiteChrome.js), with
 * its links pointing back at the home page's sections, and the cookie
 * notice so "Manage cookies" works here too.
 */
export async function SubPageFrame({ children }) {
  const c = await readSections([...CHROME_SECTIONS, "cookies"]);

  return (
    <>
      <a href="#main" className="skip-link"><InlineText value={c.navigation["skip-link-label"]} inLink /></a>
      <SiteHeader c={c} />
      {children}
      <SiteFooter c={c} />
      <CookieNotice content={c.cookies} />
    </>
  );
}

export default async function LegalPage({ slug, children }) {
  const { [slug]: page } = await readSections([slug]);

  return (
    <SubPageFrame>
      <main id="main" className="section about legal-main">
        <div className="container">
          <h1 className="h2"><InlineText value={page.title} /></h1>
          <div className="body about__body legal-body" dangerouslySetInnerHTML={{ __html: sanitizeRichText(page.body) + sanitizeRichText(page["body-2"] ?? "") }} />
          {children}
        </div>
      </main>
    </SubPageFrame>
  );
}
