import Image from "next/image";
// The chat loads on the visitor's first scroll, tap or key press (LazyChat)
import LazyChat from "@/components/Chat/LazyChat";
import BackToTop from "@/components/BackToTop/BackToTop";
import CookieNotice from "@/components/CookieNotice";
import FloorPlans from "@/components/FloorPlans";
import InlineText from "@/components/InlineText";
import LocationExplorer from "@/components/Location/LocationExplorer";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import Motion from "@/components/Motion";
import { chatTextFromContent } from "@/content/sections/chatText";
import { HERO_IMAGE_FALLBACK } from "@/content/sections/hero";
import { PLAN_PLACEHOLDER } from "@/content/sections/floorPlans";
import { readSections } from "@/lib/page-content";
import { plainTextValues, toPlainText } from "@/lib/inline-text";
import { safeHref, safeImageSrc, wholeNumber } from "@/lib/safe-url";
import { getSiteUrl } from "@/lib/site-url";
import { buildStructuredData, jsonLdScript } from "@/lib/structured-data";
import PlaceCarousel from "@/components/PlaceCarousel";
import AmenitiesCarousel from "@/components/AmenitiesCarousel";
import EnquiryDialog from "@/components/EnquiryDialog";
import { isSvg } from "@/lib/is-svg";

/*
 * Every word and image on this page comes from the admin panel, through
 * getSectionContent (src/lib/page-content.js). With the panel empty or
 * unreachable, each field falls back to the snapshot and then to its default
 * in src/content/sections/*.js, which are the page's original values, so the
 * page renders exactly as it did before the panel was connected.
 *
 * Visible text renders through <InlineText> (it may hold bold, italic or a
 * link from the panel); attributes (alt, aria-label) use plain text.
 */

function ImageStrip({ items, label }) {
  return (
    <section className="strip" aria-label={label}>
      {/* tabIndex: on phones the row scrolls sideways, so keyboard users must be able to reach it */}
      <div className="strip__row" data-stagger tabIndex={0}>
        {items.map((item, i) => (
          <figure key={`${item.src}-${i}`} className="strip__item" style={{ "--w": item.w }}>
            <Image src={item.src} alt={item.alt} fill sizes={`${Math.round((item.w / 1440) * 100)}vw`} />
          </figure>
        ))}
      </div>
    </section>
  );
}

// A figure that counts up from 0 (Motion.js) when the panel gives a whole number.
function CountFigure({ figure, count }) {
  const target = wholeNumber(count);
  return target !== null ? <span data-count={target}><InlineText value={figure} /></span> : <InlineText value={figure} />;
}

// "Download Brochure": opens the enquiry form; the PDF is offered on the
// thank-you page once the enquiry is sent (never linked from this page).
function BrochureLink({ className, label }) {
  return (
    <a href="#contact" className={className} data-enquire="brochure">
      <InlineText value={label} inLink />
    </a>
  );
}

const plain = (value) => toPlainText(value ?? "");
const list = (value) => (Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : []);

export default async function Home() {
  const c = await readSections([
    "navigation", "appearance", "hero", "intro", "place", "features", "imageStrips", "gallery", "interiors", "floorPlans",
    "location", "payment", "brochure", "about", "contact", "contactForm", "footer", "cookies", "labels",
    "chatAgent", "chatTextEn", "chatTextAr", "seo",
  ]);
  const { navigation: nav, hero, intro, place, features, gallery, interiors, payment, about, contact, footer } = c;

  const showFeatures = String(features.visible) === "true";
  const featureItems = list(features.items);
  const showStrip = String(c.imageStrips.visible) === "true";
  const aboutLogo = safeImageSrc(about.logo, "/images/partners/hh.svg");
  const strip = (items) =>
    list(items)
      .map((item) => ({ src: safeImageSrc(item.image, ""), alt: plain(item.alt), w: wholeNumber(item.width) || 316 }))
      .filter((item) => item.src);
  const slidesOf = (items) => list(items)
    .map((item) => ({
      src: safeImageSrc(item.image, ""),
      // An upload without alt text is described by its caption title
      alt: plain(item.alt) || plain(item.title),
      title: item.title || "",
      titlePlain: plain(item.title),
      text: item.text || "",
      position: /^[\d.]+% [\d.]+%$/.test(String(item.position ?? "").trim()) ? String(item.position).trim() : undefined,
    }))
    .filter((item) => item.src);
  const placeSlides = slidesOf(place.slides);
  const interiorSlides = slidesOf(interiors.slides);
  // Interiors and floor plans: each layout's render, area rows and plans
  // Screen-reader and viewer labels (Viewer & Carousel Labels section)
  const ui = plainTextValues(c.labels);
  const viewerLabels = {
    closeLabel: ui["close-label"],
    previousLabel: ui["previous-image-label"],
    nextLabel: ui["next-image-label"],
  };
  const carouselLabels = {
    hint: ui["carousel-hint"],
    positionLabel: ui["slide-position"],
    announcement: ui["slide-announcement"],
    previousLabel: plain(ui["previous-slide-label"]),
    nextLabel: plain(ui["next-slide-label"]),
  };
  const fp = c.floorPlans;
  const fallbackRender = safeImageSrc(fp.image, "/images/renders/bedroom.jpg");
  const floorPlans = {
    eyebrow: fp.eyebrow,
    heading: fp.heading,
    body: fp.body,
    tabsLabel: plain(fp["tabs-aria-label"]),
    ctaLabel: fp["cta-label"],
    ctaHref: safeHref(fp["cta-href"], "#contact"),
    planCaption: plain(fp["plan-caption"]),
    plansViewerLabel: plain(fp["plans-viewer-label"]),
    expandLabel: plain(fp["expand-aria-label"]),
    rendersViewerLabel: plain(fp["renders-viewer-label"]),
    viewerLabels,
    layouts: list(fp.plans).map((plan) => ({
      tab: plan.tab,
      heading: plan.heading,
      headingPlain: plain(plan.heading),
      text: plan.text || "",
      render: {
        src: safeImageSrc(plan.image, fallbackRender),
        alt: plain(plan.image ? plan["image-alt"] : fp["image-alt"]),
      },
      rows: [1, 2, 3, 4]
        .map((n) => [plan[`row-${n}-label`], plan[`row-${n}-value`]])
        .filter(([label]) => typeof label === "string" && label.trim() !== ""),
      // The "to be supplied" placeholder counts as no plan: the button then goes to the form
      plans: [1, 2, 3, 4].map((n) => safeImageSrc(plan[`plan-${n}-image`], "")).filter((src) => src && src !== PLAN_PLACEHOLDER),
    })),
  };
  const amenities = list(gallery.items)
    .map((g) => ({ src: safeImageSrc(g.image, ""), alt: plain(g.alt) || plain(g.title), title: g.title || "", text: g.text || "" }))
    .filter((g) => g.src);

  // JSON-LD: the developer and the project, from the facts on this page only
  const structuredData = buildStructuredData({
    siteUrl: getSiteUrl(), seo: c.seo, hero, intro, about, contact, footer, location: c.location,
  });

  return (
    <>
      {structuredData && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structuredData) }} />
      )}
      <a href="#main" className="skip-link"><InlineText value={nav["skip-link-label"]} inLink /></a>
      <div className="progress" aria-hidden="true" data-progress />

      <SiteHeader c={c} home />

      <main id="main">
        {/* Hero: full-width render below the header, centred copy in the lower part */}
        <section className="hero" id="top" data-hero>
          <div className="hero__media" data-hero-img>
            <Image
              src={safeImageSrc(hero.image, HERO_IMAGE_FALLBACK)}
              alt={plain(hero["image-alt"])}
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
            />
          </div>
          <div className="hero__shade" aria-hidden="true" />
          <div className="container hero__content">
            <h1 className="hero__title">
              {/* A line break typed in the panel (<br>) starts a new line; each line rises in turn */}
              {String(hero.title ?? "").split(/<br\s*\/?>/i).map((line, i) => (
                <span key={i} className="hero__line"><span data-hero-line><InlineText value={line.trim()} /></span></span>
              ))}
            </h1>
            {/* The text under the heading: left out when blank in the panel */}
            {plain(hero.body).trim() && <p className="hero__body" data-hero-body><InlineText value={hero.body} /></p>}
            <a href={safeHref(hero["cta-href"], "#floor-plans")} className="btn hero__cta" data-hero-btn data-enquire="prices">
              <InlineText value={hero["cta-label"]} inLink />
            </a>
          </div>
        </section>

        {/* Project overview */}
        <section className="overview bg-mint" aria-labelledby="overview-title">
          <div className="container">
            <p className="eyebrow" data-reveal="eyebrow"><InlineText value={intro.eyebrow} /></p>
            <h2 className="display-40" id="overview-title" data-reveal="heading"><InlineText value={intro.heading} /></h2>
            <p className="lead" data-reveal="body">
              <InlineText value={intro.body} />
            </p>
            <ul className="overview__stats" data-stagger>
              {list(intro.stats).map((f, i) => (
                <li key={i}>
                  <p className="overview__fig">
                    <CountFigure figure={f.figure} count={f.count} />
                  </p>
                  <p className="label"><InlineText value={f.label} /></p>
                </li>
              ))}
            </ul>
            <div className="btn-row overview__actions">
              <BrochureLink className="btn btn--fill" label={intro["brochure-label"]} />
              <a href={safeHref(intro["request-href"], "#contact")} className="btn btn--line" data-enquire="request"><InlineText value={intro["request-label"]} inLink /></a>
            </div>
          </div>
        </section>

        {/* A considered sense of place: draggable render carousel */}
        <section className="place" aria-labelledby="place-title">
          <div className="container">
            <h2 className="display-40" id="place-title" data-reveal="heading"><InlineText value={place.heading} /></h2>
            <p className="lead" data-reveal="body">
              <InlineText value={place.body} />
            </p>
          </div>
          {placeSlides.length > 0 && <PlaceCarousel slides={placeSlides} label={plain(place.heading)} {...carouselLabels} />}
        </section>

        {/* Project features: hidden in the new design, switched on from the panel */}
        {showFeatures && (
          <section className="section features bg-green">
            <div className="container">
              <p className="eyebrow" data-reveal="eyebrow"><InlineText value={features.eyebrow} /></p>
              <ul className="stats" data-stagger>
                {featureItems.map((f, i) => (
                  <li className="feature" key={i}>
                    <p className="figure feature__fig">
                      <CountFigure figure={f.figure} count={f.count} />
                    </p>
                    <p className="label feature__label"><InlineText value={f.label} /></p>
                    <p className="body-sm feature__text"><InlineText value={f.text} /></p>
                  </li>
                ))}
              </ul>
              <a href={safeHref(features["cta-href"], "#contact")} className="btn btn--light" data-enquire="request"><InlineText value={features["cta-label"]} inLink /></a>
            </div>
          </section>
        )}

        {/* Interior image row: hidden in the new design, switched on from the panel */}
        {showStrip && <ImageStrip items={strip(c.imageStrips["interior-items"])} label={plain(c.imageStrips["interior-label"])} />}

        <FloorPlans {...floorPlans} />

        {/* Payment plan */}
        <section className="section payment bg-mint" id="payment-plan">
          <div className="container">
            <p className="eyebrow" data-reveal="eyebrow"><InlineText value={payment.eyebrow} /></p>
            <h2 className="display-40" data-reveal="heading"><InlineText value={payment.heading} /></h2>
            {plain(payment.summary) && <p className="lead payment__summary" data-reveal="body"><InlineText value={payment.summary} /></p>}
            <div className="split">
              <div>
                <p className="figure"><CountFigure figure={payment["before-percent"]} count={payment["before-percent"]} />%</p>
                <p className="label"><InlineText value={payment["before-label"]} /></p>
              </div>
              <div>
                <p className="figure"><CountFigure figure={payment["handover-percent"]} count={payment["handover-percent"]} />%</p>
                <p className="label"><InlineText value={payment["handover-label"]} /></p>
              </div>
            </div>
            <ul className="stats schedule" data-stagger>
              {list(payment.schedule).map((s, i) => (
                <li key={i}>
                  <p className="figure"><InlineText value={s.figure} /></p>
                  <p className="label"><InlineText value={s.label} /></p>
                </li>
              ))}
            </ul>
            <p className="fine">
              <InlineText value={payment["fine-print"]} />
            </p>
            <div className="btn-row">
              <BrochureLink className="btn btn--fill" label={payment["brochure-label"]} />
              <a href={safeHref(payment["cta-href"], "#contact")} className="btn btn--line" data-enquire="request"><InlineText value={payment["cta-label"]} inLink /></a>
            </div>
          </div>
        </section>

        {/* Amenities: centred heading and intro, then a draggable row of cards */}
        <section className="amenities" id="amenities" aria-labelledby="amenities-title">
          <div className="container amenities__head">
            {plain(gallery.eyebrow) && <p className="eyebrow" data-reveal="eyebrow"><InlineText value={gallery.eyebrow} /></p>}
            <h2 className="display-40" id="amenities-title" data-reveal="heading"><InlineText value={gallery.heading} /></h2>
            {plain(gallery.body) && <p className="lead" data-reveal="body"><InlineText value={gallery.body} /></p>}
          </div>
          {amenities.length > 0 && <AmenitiesCarousel items={amenities} label={plain(gallery.heading)} hint={carouselLabels.hint} positionLabel={carouselLabels.positionLabel} previousLabel={carouselLabels.previousLabel} nextLabel={carouselLabels.nextLabel} />}
        </section>

        {/* An expression of understated luxury: interiors carousel */}
        <section className="place interiors" aria-labelledby="interiors-title">
          <div className="container">
            <h2 className="display-40" id="interiors-title" data-reveal="heading"><InlineText value={interiors.heading} /></h2>
            <p className="lead" data-reveal="body">
              <InlineText value={interiors.body} />
            </p>
          </div>
          {interiorSlides.length > 0 && <PlaceCarousel slides={interiorSlides} label={plain(interiors.heading)} {...carouselLabels} />}
        </section>

        {/* Location: copy on the left half, Mapbox map on the right half */}
        <section className="location" id="location">
          <LocationExplorer content={c.location}>
            {plain(c.location.eyebrow) && <p className="eyebrow" data-reveal="eyebrow"><InlineText value={c.location.eyebrow} /></p>}
            <h2 className="display-40" data-reveal="heading"><InlineText value={c.location.heading} /></h2>
            <p className="lead" data-reveal="body">
              <InlineText value={c.location.body} />
            </p>
          </LocationExplorer>
        </section>

        {/* About the developer: logo, heading and button left; text right */}
        <section className="section about" id="about">
          {/* Three columns: the H&H logo, the heading, then the text with the button under it */}
          <div className="container about__grid">
            <div className="about__brand">
              {aboutLogo && (
                <Image className="about__logo" src={aboutLogo} alt="" width={180} height={90} unoptimized={isSvg(aboutLogo)} />
              )}
            </div>
            <div className="about__head">
              {plain(about.eyebrow) && <p className="eyebrow" data-reveal="eyebrow"><InlineText value={about.eyebrow} /></p>}
              <h2 className="display-46" data-reveal="heading"><InlineText value={about.heading} /></h2>
            </div>
            <div className="about__body">
              <div data-reveal="body">
                {list(about.paragraphs).map((p, i) => (
                  <p className="lead" key={i}>
                    <InlineText value={p.text} />
                  </p>
                ))}
              </div>
              <BrochureLink className="btn btn--line about__btn" label={about["brochure-label"]} />
            </div>
          </div>
        </section>

        {/* Register your interest: full-width render; the button opens the form */}
        <section className="register" id="contact" aria-labelledby="register-title">
          <div className="register__media" aria-hidden="true">
            <Image src={safeImageSrc(contact.image, "/images/renders/hero-aerial-canal-2876.jpg")} alt="" fill sizes="100vw" />
          </div>
          <div className="container register__content">
            <p className="eyebrow" data-reveal="eyebrow"><InlineText value={contact.eyebrow} /></p>
            <h2 className="display-46" id="register-title" data-reveal="heading"><InlineText value={contact.heading} /></h2>
            <p className="lead" data-reveal="body"><InlineText value={contact.intro} /></p>
            <EnquiryDialog buttonLabel={contact["button-label"]} title={contact["form-title"]} eyebrow={contact["form-eyebrow"]} intro={contact["form-intro"]} pointsTitle={contact["form-points-title"]} points={contact["form-points"]} sideImage={safeImageSrc(hero.image, HERO_IMAGE_FALLBACK)} formContent={c.contactForm} closeLabel={ui["close-label"]} />
          </div>
        </section>
      </main>

      <SiteFooter c={c} home />

      <BackToTop />
      <LazyChat {...chatProps(c)} />
      <CookieNotice content={c.cookies} />
      <Motion />
    </>
  );
}

// The chat widget's props, from the Chat Widget and Chat Text sections.
function chatProps(c) {
  const agent = c.chatAgent;
  return {
    agentPhoto: safeImageSrc(agent["agent-photo"], "/images/agent/avatar.webp"),
    agentPhotoSquare: safeImageSrc(agent["agent-photo-square"], "/images/agent/avatar-square.webp"),
    projectName: plain(agent["project-name"]),
    projectShortName: plain(agent["project-short-name"]),
    callNumber: plain(agent["call-number"]).trim(),
    whatsappNumber: plain(agent["whatsapp-number"]).trim(),
    teaser: {
      enabled: String(agent["teaser-enabled"]) === "true",
      delaySeconds: wholeNumber(agent["teaser-delay-seconds"]) ?? 15,
      scrollPercent: wholeNumber(agent["teaser-scroll-percent"]) ?? 40,
    },
    brokerLinks: list(agent["broker-links"])
      .map((link) => ({
        url: safeHref(link.url, ""),
        label: { en: plain(link["label-en"]), ar: plain(link["label-ar"]) },
      }))
      .filter((link) => link.url),
    // Plain text: chat lines are mixed with what the visitor types, so never HTML.
    copy: {
      en: chatTextFromContent(plainTextValues(c.chatTextEn), "en"),
      ar: chatTextFromContent(plainTextValues(c.chatTextAr), "ar"),
    },
  };
}
