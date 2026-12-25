import Image from "next/image";
import Link from "next/link";

import InlineText from "@/components/InlineText";
import MobileMenu from "@/components/MobileMenu";
import { isSvg } from "@/lib/is-svg";
import { toPlainText } from "@/lib/inline-text";
import { realValue } from "@/lib/placeholder";
import { isExternalHref, safeHref, safeImageSrc } from "@/lib/safe-url";

/*
 * The site header and footer, the same on every page. On the home page the
 * links jump to its sections ("#location"); on any other page they go to
 * those sections of the home page ("/#location"). Content comes from the
 * navigation, appearance, footer and contact sections of the panel.
 */
const DEFAULT_LOGO = "/logo/eden-house-black.svg";
export const CHROME_SECTIONS = ["navigation", "appearance", "footer", "contact"];

const plain = (value) => toPlainText(value ?? "");
const list = (value) => (Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : []);

// A same-page anchor from the panel points back at the home page elsewhere.
function linkFor(home) {
  return (value, fallback) => {
    const href = safeHref(value, fallback);
    return !home && href.startsWith("#") ? `/${href}` : href;
  };
}

function Logo({ ariaLabel, src, home, priority = false }) {
  return (
    // Always the home page. On the home page Motion glides to the top instead
    // of reloading, and leaves a clean address (no #top).
    <Link href="/" className="logo" aria-label={ariaLabel} {...(home ? { "data-to-top": "" } : {})}>
      <Image src={src} alt="" width={638} height={458} priority={priority} />
    </Link>
  );
}

export function SiteHeader({ c, home = false }) {
  const nav = c.navigation;
  const link = linkFor(home);
  const navLinks = list(nav.links).map((item) => ({ label: item.label, href: link(item.href, "#") }));
  const ctaHref = link(nav["cta-href"], "#contact");

  return (
    <header className={home ? "header" : "header is-scrolled"} {...(home ? { "data-header": "" } : {})}>
      <div className="container header__inner">
        <Logo ariaLabel={plain(nav["logo-aria-label"])} src={safeImageSrc(c.appearance["logo-header"], DEFAULT_LOGO)} home={home} priority />
        <nav className="nav" aria-label={plain(nav["nav-aria-label"])}>
          <ul className="nav__links label">
            {navLinks.map((item, i) => (
              <li key={`${item.href}-${i}`}><a href={item.href}><InlineText value={item.label} inLink /></a></li>
            ))}
          </ul>
          <a href={ctaHref} className="btn btn--fill" {...(home ? { "data-enquire": "callback" } : {})}><InlineText value={nav["cta-label"]} inLink /></a>
          <MobileMenu
            links={navLinks}
            ctaLabel={nav["cta-label"]}
            ctaHref={ctaHref}
            enquire={home}
            menuLabel={plain(nav["mobile-menu-aria-label"])}
            openLabel={plain(nav["menu-open-label"])}
            closeLabel={plain(nav["menu-close-label"])}
          />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ c, home = false }) {
  const { footer, contact, navigation: nav } = c;
  const link = linkFor(home);
  const contacts = list(contact.details).map((item) => ({ ...item, href: safeHref(item.href, "#contact") }));
  const privacyHref = safeHref(footer["privacy-href"], "/privacy");
  // The permit line and QR code show only once they are filled in (never a placeholder)
  const permitNumber = realValue(plain(footer["permit-number"]));
  // The project's Madmoun QR code (public/images/footer) until one is uploaded in the panel
  const permitQr = safeImageSrc(footer["permit-qr"], "/images/footer/eden-qr.jpg");
  const reraNumber = realValue(plain(footer["rera-number"]));

  return (
    <footer className="footer bg-mint">
      <div className="container">
        <div className="footer__grid" data-stagger>
          <div className="footer__brand">
            <Logo ariaLabel={plain(nav["logo-aria-label"])} src={safeImageSrc(c.appearance["logo-footer"], DEFAULT_LOGO)} home={home} />
            {realValue(plain(footer.address)) && <p className="fine footer__address"><InlineText value={footer.address} /></p>}
          </div>
          <div className="footer__col footer__explore">
            <p className="label"><InlineText value={footer["explore-heading"]} /></p>
            <ul>
              {list(footer["explore-links"]).map((item, i) => (
                <li key={i}><a href={link(item.href, "#")}><InlineText value={item.label} inLink /></a></li>
              ))}
            </ul>
          </div>
          <div className="footer__col footer__contact-col">
            <div className="footer__contact">
              <p className="label"><InlineText value={footer["contact-heading"]} /></p>
              <ul>
                {contacts.map((d, i) => (
                  <li key={i}><a href={d.href} aria-label={plain(d.label) ? `${plain(d.label)}: ${plain(d.value)}` : undefined}><InlineText value={d.value} inLink /></a></li>
                ))}
              </ul>
            </div>
            <ul className="footer__legal">
              <li>
                <a
                  href={privacyHref}
                  {...(isExternalHref(privacyHref) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <InlineText value={footer["privacy-label"]} inLink />
                </a>
              </li>
              <li><Link href="/terms"><InlineText value={footer["terms-label"]} inLink /></Link></li>
              <li><Link href="/cookies"><InlineText value={footer["cookie-policy-label"]} inLink /></Link></li>
              <li><Link href="/disclaimer"><InlineText value={footer["disclaimer-label"]} inLink /></Link></li>
              <li><button type="button" className="footer__link" data-manage-cookies><InlineText value={footer["manage-cookies-label"]} inLink /></button></li>
            </ul>
          </div>
          <div className="footer__col footer__partners">
            {list(footer.partners).map((p, i) => {
              const logo = safeImageSrc(p.logo, "");
              return (
                <div key={i}>
                  <p className="label"><InlineText value={p.label} /></p>
                  {logo ? (
                    <Image className="footer__partner-logo" src={logo} alt={plain(p.name)} width={140} height={40} unoptimized={isSvg(logo)} />
                  ) : (
                    <p className="footer__partner"><InlineText value={p.name} /></p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {/* Two columns: the permit's QR code with the DLD line and the permit and RERA numbers, then the copyright */}
        <div className="footer__base fine">
          <div className="footer__permit">
            {permitQr && (
              <Image
                className="footer__qr"
                src={permitQr}
                alt={plain(footer["permit-qr-alt"]) || (permitNumber ? `${plain(footer["permit-label"])} ${permitNumber}` : "")}
                width={50}
                height={50}
                // Served as uploaded: re-compressing a QR code blurs its squares
                unoptimized
              />
            )}
            {(permitNumber || reraNumber) && (
              <div className="footer__numbers">
                {permitNumber && realValue(plain(footer["verified-text"])) && <p><InlineText value={footer["verified-text"]} /></p>}
                <p>
                  {permitNumber && <span className="footer__num"><InlineText value={footer["permit-label"]} /> {permitNumber}</span>}
                  {permitNumber && reraNumber && <span className="footer__sep" aria-hidden="true"> | </span>}
                  {reraNumber && <span className="footer__num"><InlineText value={footer["rera-label"]} /> {reraNumber}</span>}
                </p>
              </div>
            )}
          </div>
          <p className="footer__copyright"><InlineText value={footer.copyright} /></p>
        </div>
      </div>
    </footer>
  );
}

/*
 * General information for the 404 and thank-you pages: the footer's own
 * section links and contact details, so they always match the footer.
 */
export function PageInfo({ c, linksHeading, contactHeading }) {
  const link = linkFor(false);
  const links = list(c.footer["explore-links"]);
  const contacts = list(c.contact.details).map((item) => ({ ...item, href: safeHref(item.href, "/#contact") }));
  return (
    <div className="page-info">
      {links.length > 0 && (
        <div>
          <p className="label"><InlineText value={linksHeading} /></p>
          <ul className="page-info__list">
            {links.map((item, i) => (
              <li key={i}><a href={link(item.href, "/")}><InlineText value={item.label} inLink /></a></li>
            ))}
          </ul>
        </div>
      )}
      {contacts.length > 0 && (
        <div>
          <p className="label"><InlineText value={contactHeading} /></p>
          <ul className="page-info__list">
            {contacts.map((d, i) => (
              <li key={i}><a href={d.href} aria-label={plain(d.label) ? `${plain(d.label)}: ${plain(d.value)}` : undefined}><InlineText value={d.value} inLink /></a></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
