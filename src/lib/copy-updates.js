/*
 * December 2026 copy review. A panel field that still holds the exact old
 * wording shows the new wording instead; anything an editor has changed
 * since is left alone, so the panel stays in charge. Images are never
 * touched. Once every panel has been re-saved with the new copy, this file
 * does nothing and can be removed.
 *
 * Matching ignores case, spacing and curly quotes, because the panel copies
 * were typed by hand ("Life Along the Canal" vs "Life Along The Canal").
 * List rules are tied to an item's position AND its old text; "*" rules
 * (one rule or a list of them) apply to an item in any position.
 *
 * An "old" value may be a list of wordings, all replaced.
 *
 * Pure, no dependencies.
 */
import { NOTICE, TERMS_BODY } from "@/content/sections/legal";
const SIEMENS_OLD =
  "Porcelain tile flooring, natural wood-textured wall panelling, bespoke kitchens and integrated Siemens-or-similar appliances.";
const SIEMENS_NEW =
  "Porcelain tile flooring, natural wood-textured wall panelling, bespoke kitchens and integrated Siemens (or similar) appliances.";
const CANAL_OLD_TEXT = "Direct access to the 6.4 km canal promenade, with waterfront views and walkable surroundings.";

// section -> field -> [old, new]
const FIELDS = {
  // General Terms of use replace the holding notice (December 2026)
  terms: { title: [["Terms & conditions", "Terms and conditions"], "Terms of use"], body: [NOTICE, TERMS_BODY] },
  seo: {
    "meta-title": ["Eden House The Park by Refine | Low-Rise Living On The Canal", "Eden House The Park | Low-rise living on the Dubai Water Canal"],
    "meta-description": ["Low-Rise Residences On The Dubai Water Canal, Developed By H&H", "Seven low-rise buildings beside Al Safa Park, developed by H&H. Two, three and four-bedroom residences on the Dubai Water Canal."],
    "og-title": ["Eden House The Park by Refine | Low-Rise Living On The Canal", "Eden House The Park | Low-rise living on the Dubai Water Canal"],
    "og-description": ["Low-Rise Residences On The Dubai Water Canal, Developed By H&H", "Seven low-rise buildings beside Al Safa Park, developed by H&H. Two, three and four-bedroom residences on the Dubai Water Canal."],
  },
  navigation: {
    "cta-label": ["Request Callback", "Request a callback"],
  },
  // Refine chat flow guide (Eden House The Park chat): opening lines (Eden keeps
  // "floor plans", copy deck items 95 and 96) and 9:00-17:00 hours
  chatTextEn: {
    headerSubtitle: ["by Refine", ""],
    onlineBadge: ["We are online", "We are online"],
    "option-unit-2br": ["2 Bedroom", "Two-bedroom"],
    "option-unit-3br": ["3 Bedroom", "Three-bedroom"],
    "option-unit-4br": ["4 Bedroom", "Four-bedroom"],
    "option-budget-3m-plus": ["AED 3M and above", "AED 3M and above"],
    introTitle: ["Reach out to us", "Reach out to us"],
    introSubtitle: ["Let us know how we can help you", "Let us know how we can help you"],
    textUsButton: ["Text us", "Text us"],
    toggleHoverLabel: ["Talk to us", "Talk to us"],
    startNewEnquiry: ["Start new enquiry", "Start new enquiry"],
    errorTitle: ["Submission not completed", "Submission not completed"],
    tryAgain: ["Try again", "Try again"],
    editDetails: ["Edit details", "Edit details"],
    metaBot: ["Refine • Just now", "Refine • Just now"],
    metaVisitor: ["You • Just now", "You • Just now"],
    greetingTitle: [["Hi there, thanks for visiting {{project_name}} by Refine.", "Hi there, welcome to {{project_name}} by Refine!"], "Welcome to {{project_name}}. How can we help?"],
    greetingSubtitle: ["Answer a few quick questions and I'll get you the floor plans, the payment plan and a direct line to our team.", "Answer a few quick questions and I'll get you the floor plans, the payment plan, and a direct line to our team, takes under a minute."],
    scheduleText: ["Our experts are back Mon–Fri, 9 AM–6 PM. When should we call you?", "Our experts are back Mon–Fri, 9:00–17:00 (Dubai time). When should we call you?"],
  },
  chatTextAr: {
    headerSubtitle: ["من Refine", ""],
    greetingTitle: [["مرحباً، شكراً لزيارتك {{project_name}} من Refine.", "مرحباً، أهلاً بك في {{project_name}} من Refine!"], "أهلاً بك في {{project_name}}. كيف يمكننا مساعدتك؟"],
    greetingSubtitle: ["أجب عن بضعة أسئلة سريعة وسأزودك بالمخططات وخطة الدفع وخط تواصل مباشر مع فريقنا.", "أجب عن بضعة أسئلة سريعة وسأزودك بالمخططات وخطة الدفع وخط تواصل مباشر مع فريقنا، في أقل من دقيقة."],
    scheduleText: ["خبراؤنا متاحون من الاثنين إلى الجمعة، من 9 صباحاً حتى 6 مساءً. متى نتصل بك؟", "خبراؤنا متاحون من الاثنين إلى الجمعة، من 9:00 حتى 17:00 (بتوقيت دبي). متى نتصل بك؟"],
  },
  // Kira's December brief: the form button
  contactForm: {
    "submit-label": ["Submit a request", "Send request"],
  },
  footer: {
    "terms-label": [["Terms & Conditions", "Terms and conditions"], "Terms of use"],
    "privacy-label": ["Privacy Policy", "Privacy policy"],
    "manage-cookies-label": ["Manage Cookies", "Manage cookies"],
    // December footer sample: DLD permit wording
    "permit-label": ["Trakheesi permit no.", "DLD Permit No."],
    "rera-label": ["RERA no.", "RERA Project No."],
    // Confirmed numbers: a panel field saved blank shows them; a typed number wins
    "permit-number": ["", "677961"],
    "rera-number": ["", "3382"],
  },
  hero: {
    // The one-line version from the review table also gets the line break.
    title: [
      ["Homes Along The Dubai Water Canal", "Living inside a park, on the Dubai Water Canal"],
      "Living inside a park,<br>on the Dubai Water Canal",
    ],
    body: ["Seven Low-Rise Buildings Beside Al Safa Park, Developed By H&H.", "Seven low-rise buildings beside Al Safa Park, developed by H&H"],
  },
  intro: {
    heading: ["The Eden House Experience", "Everyday life, gently looked after"],
    body: [
      "Signature hospitality, personalised services and dedicated care bring a more refined approach to everyday living.",
      "Eden House hospitality is part of daily life here, from valet arrival to home care, so everything runs with ease.",
    ],
    "request-label": ["Submit Request", "Request a callback"],
  },
  place: {
    heading: ["A Considered Sense Of Place", "A park, restored along the canal"],
    body: [
      "A residential setting defined by understated elegance, a connection to nature and a sense of belonging.",
      "The masterplan honours the original Al Safa Park, with seven low-rise buildings set within private gardens beside the canal.",
    ],
  },
  floorPlans: {
    eyebrow: ["Interiors To Elevate Your Living", "Floor plans"],
    heading: ["The Comfort Of Space And Privacy", "Room to live, inside and out"],
    body: [
      "Generously proportioned two-bedroom residences with private outdoor spaces and a welcoming sense of comfort.",
      "Two, three and four-bedroom residences, each with private outdoor space.",
    ],
  },
  payment: {
    heading: ["Favourable Payment Plan For A Distinctive Home", "A simple 30/70 payment plan"],
    "fine-print": [
      "A clearly structured payment schedule, offering greater financial flexibility as your future home takes shape.",
      "30% in four instalments before handover, then 70% on handover. The 4% DLD fee and admin fee are paid on booking.",
    ],
    "cta-label": ["Submit Request", "Request a callback"],
  },
  gallery: {
    heading: ["A Life Exceptionally Well Catered For", "Life grows at the park"],
    body: [
      "From bespoke in-residence services to private wellness facilities and landscaped retreats, every aspect of life is supported by the signature care of Eden House.",
      "A car-free park runs through the centre, with pools, wellness and resident spaces across the seven buildings.",
    ],
  },
  interiors: {
    heading: ["An Expression Of Understated Luxury", "Natural materials, chosen for warmth"],
    body: [
      "A refined approach to architecture and interiors, bringing together natural warmth, contemporary elegance and an enduring sense of home.",
      "Architecture by dxb lab and interiors by H&H, in limestone, oak, timber and textured plaster.",
    ],
  },
  location: {
    heading: ["A Rare Address Between Park And Canal", "Between the park, the canal and the city"],
  },
  about: {
    heading: ["H&H — A Legacy Of Design Excellence", "About H&H"],
  },
  contact: {
    heading: ["Register Your Interest", "Register your interest"],
    "form-title": ["Register Your Interest", "Register your interest"],
    intro: [
      "Explore an exclusive collection of residences, discover the available floor plans and connect with our sales team to find a home that feels distinctly yours.",
      "Share your details and our sales team will send prices, available units and floor plans.",
    ],
  },
};

// section -> list -> index -> { field: [old, new] }; `onlyIf` names fields
// whose OLD value must also match before the item is changed.
const LISTS = {
  // Director's style: "Two-bedroom", not "2 Bedroom" (December 2026)
  contactForm: {
    "residence-choices": {
      "*": [
        { label: [["2 Bedroom", "2 Bedrooms", "2BR", "2 BR"], "Two-bedroom"] },
        { label: [["3 Bedroom", "3 Bedrooms", "3BR", "3 BR"], "Three-bedroom"] },
        { label: [["4 Bedroom", "4 Bedrooms", "4BR", "4 BR"], "Four-bedroom"] },
      ],
    },
  },
  footer: {
    "explore-links": {
      "*": [{ label: ["Floor Plans", "Floor plans"] }, { label: ["Payment Plan", "Payment plan"] }],
    },
  },
  intro: {
    stats: {
      3: {
        onlyIf: { figure: "Eden House" },
        figure: ["Eden House", "7"],
        count: ["", "7"],
        label: ["Hospitality", "Low-rise buildings"],
      },
    },
  },
  place: {
    slides: {
      0: {
        title: ["Life Along The Canal", "Life along the canal"],
        text: [CANAL_OLD_TEXT, "Direct access to the 6.4 km canal promenade, straight from the community."],
        alt: ["Aerial view of the buildings along the Dubai Water Canal", "Life along the canal"],
      },
      1: {
        title: ["Life Along The Canal", "Views to the city"],
        text: [CANAL_OLD_TEXT, "Open views to the canal, the private gardens and Burj Khalifa."],
        alt: ["Canal promenade beside the buildings, with the city skyline behind", "Views to the city"],
      },
      2: {
        title: ["Rooted In The Greenery", "Rooted in the greenery"],
        text: [
          "Beside Al Safa Park, seven low-rise buildings sit within a richly landscaped setting.",
          "Beside Al Safa Park, seven low-rise buildings sit within landscaped private gardens.",
        ],
        alt: ["Rooted In The Greenery", "Rooted in the greenery"],
      },
    },
  },
  gallery: {
    items: {
      0: {
        title: ["Personalised In-Residence Services", "Services on request"],
        text: [
          "Private chefs, butlers, housekeeping and tailored home care, arranged around your individual needs.",
          "Private chefs, in-home butlers, housekeeping and home care, arranged à la carte.",
        ],
        alt: ["Personalised In-Residence Services", "Services on request"],
      },
      1: {
        title: ["Five Pools Across The Community", "Five pools, two for children"],
        alt: ["Five Pools Across The Community", "Five pools, two for children"],
      },
      2: {
        title: ["A Dedicated Wellness Retreat", "Wellness, close to home"],
        text: [
          "A car-free park sits at the centre of the community, with playgrounds and gardens between the buildings.",
          "Treatment suites, saunas, steam rooms and jacuzzis with cold plunge pools.",
        ],
        alt: ["A Dedicated Wellness Retreat", "Wellness, close to home"],
      },
      3: {
        title: ["Spaces Reserved For Residents", "Spaces for residents"],
        text: [
          "Elegant residents' lounges and shared working spaces offer privacy, comfort and opportunities to connect.",
          "Residents' lounges, shared working spaces and children's playrooms across the buildings.",
        ],
        alt: ["Spaces Reserved For Residents", "Spaces for residents"],
      },
      4: {
        title: ["Movement Beyond The Ordinary", "Gyms and movement studios"],
        text: [
          "Curated movement studios, state-of-the-art fitness suites and one-on-one training suited to your routine.",
          "Gyms and movement studios in the buildings, with in-residence personal training on request.",
        ],
        alt: ["Movement Beyond The Ordinary", "Gyms and movement studios"],
      },
      5: {
        title: ["Everyday Living, Attentively Cared For.", "Everyday living, looked after"],
        alt: ["Everyday Living, Attentively Cared For.", "Everyday living, looked after"],
      },
    },
  },
  interiors: {
    slides: {
      1: {
        title: ["Finishes Of Distinction", "Finishes and kitchens"],
        text: [SIEMENS_OLD, SIEMENS_NEW],
        alt: [SIEMENS_OLD, "Finishes and kitchens"],
      },
      2: {
        title: ["A Refined Material Palette", "Shared interiors"],
        alt: ["A Refined Material Palette", "Shared interiors"],
      },
    },
  },
  about: {
    paragraphs: {
      0: {
        text: [
          "Established in Dubai in 2007, H&H is a developer and asset manager recognised for its commitment to exceptional craftsmanship, architectural integrity and enduring quality. Its distinguished portfolio includes collaborations with globally renowned names such as Four Seasons, Aman and Rosewood, alongside its own residential hospitality brand, Eden House. Through a carefully curated approach to development, H&H continues to create distinctive addresses that bring together design, quality and a refined way of living.",
          "Established in Dubai in 2007, H&H is a developer and asset manager. Its portfolio includes projects with Four Seasons, Aman and Rosewood, alongside its own residential hospitality brand, Eden House.",
        ],
      },
    },
  },
};

/*
 * Buttons, labels and small headings in sentence case (December 2026). A
 * panel field holding the same words in any capitalisation ("Payment Plan",
 * "PAYMENT PLAN") shows them as below; different wording is left alone.
 * Rules already set above for a field take priority.
 */
const SENTENCE_CASE = {
  intro: { eyebrow: "Project overview", "brochure-label": "Download brochure" },
  features: { eyebrow: "Project features", "cta-label": "Submit request" },
  floorPlans: { "cta-label": "View floor plan samples" },
  hero: { "cta-label": "Get prices & floor plans" },
  payment: { eyebrow: "Payment plan", "before-label": "Before handover", "handover-label": "On handover", "brochure-label": "Download brochure" },
  about: { "brochure-label": "Download brochure" },
  contact: { eyebrow: "Reach out to us", "button-label": "Enquire now" },
  contactForm: {
    "first-name-label": "First name", "last-name-label": "Last name", "residence-label": "Residence type",
    "phone-label": "Mobile phone", "thank-you-title": "Thank you",
  },
  cookies: { title: "Your privacy" },
  location: { "reset-label": "Reset view", "directions-label": "See directions" },
  notFound: { title: "Page not found", "home-label": "Back to the home page" },
  thankYou: { title: "Thank you", "brochure-label": "Download brochure", "floor-plans-label": "Download floor plans", "home-label": "Back to the home page" },
  privacy: { title: "Privacy policy" },
  terms: { title: "Terms of use" },
};
const SENTENCE_CASE_LISTS = {
  navigation: { links: { label: ["Payment plan", "Floor plans"] } },
  intro: { stats: { label: ["Bedroom homes", "Canal promenade"] } },
  features: { items: { label: ["Bedroom homes", "Canal promenade"] } },
  floorPlans: { plans: Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`row-${n}-label`, ["Suite area", "Balcony area", "Total area"]])) },
  footer: { partners: { label: ["Development by", "Owned by", "Sales partner"] } },
};
for (const [section, fields] of Object.entries(SENTENCE_CASE)) {
  FIELDS[section] ??= {};
  for (const [field, text] of Object.entries(fields)) FIELDS[section][field] ??= [text, text];
}
for (const [section, lists] of Object.entries(SENTENCE_CASE_LISTS)) {
  LISTS[section] ??= {};
  for (const [list, fields] of Object.entries(lists)) {
    LISTS[section][list] ??= {};
    const rules = [LISTS[section][list]["*"] ?? []].flat();
    for (const [field, texts] of Object.entries(fields)) for (const text of texts) rules.push({ [field]: [text, text] });
    LISTS[section][list]["*"] = rules;
  }
}

// Image descriptions (alt text) that still named the old slide titles or the
// old photos (December 2026 review). Applied to any slide, after the rules
// above. "unless" keeps the description when the old default photo is still
// in place, so it never describes a photo that is not there.
const ALT_UPDATES = {
  place: {
    slides: [
      { alt: ["Life along the canal", "The canal promenade"] },
      { alt: ["Views to the city", "Breathtaking views"] },
      { alt: ["Rooted in the greenery", "Landscape by WAHO"] },
    ],
  },
  interiors: {
    slides: [{ alt: [["A Refined Material Palette", "Shared interiors"], "Natural materials and geometric harmony"] }],
  },
  floorPlans: {
    plans: [
      { "image-alt": ["Lounge with seating and a long dining table", "Three-bedroom living and dining room"], unless: { image: "/images/renders/residents-lounge.jpg" } },
      { "image-alt": ["Corridor with green marble walls", "Four-bedroom living room with city views"], unless: { image: "/images/renders/marble-corridor.jpg" } },
    ],
  },
};
for (const [section, lists] of Object.entries(ALT_UPDATES)) {
  LISTS[section] ??= {};
  for (const [list, rules] of Object.entries(lists)) {
    LISTS[section][list] ??= {};
    LISTS[section][list]["*"] = [...[LISTS[section][list]["*"] ?? []].flat(), ...rules];
  }
}

function matchesOld(value, old) {
  return Array.isArray(old) ? old.some((o) => sameCopy(value, o)) : sameCopy(value, old);
}

export function sameCopy(a, b) {
  const norm = (v) =>
    String(v ?? "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  return norm(a) === norm(b);
}

function updateItem(item, rule) {
  if (!item || typeof item !== "object") return item;
  const { onlyIf, unless, ...fields } = rule;
  if (onlyIf && !Object.entries(onlyIf).every(([key, old]) => matchesOld(item[key], old))) return item;
  if (unless && Object.entries(unless).some(([key, old]) => matchesOld(item[key], old))) return item;
  let next = item;
  for (const [key, [oldText, newText]] of Object.entries(fields)) {
    if (matchesOld(item[key], oldText)) {
      if (next === item) next = { ...item };
      next[key] = newText;
    }
  }
  return next;
}

/** The section's content with any still-old wording swapped for the new. */
export function applyCopyUpdates(section, content) {
  const fields = FIELDS[section];
  const lists = LISTS[section];
  if (!content || (!fields && !lists)) return content;
  const next = { ...content };
  for (const [key, [oldText, newText]] of Object.entries(fields ?? {})) {
    if (matchesOld(next[key], oldText)) next[key] = newText;
  }
  for (const [key, byIndex] of Object.entries(lists ?? {})) {
    if (!Array.isArray(next[key])) continue;
    const anywhere = [byIndex["*"] ?? []].flat();
    next[key] = next[key].map((item, i) =>
      [...(byIndex[i] ? [byIndex[i]] : []), ...anywhere].reduce((current, rule) => updateItem(current, rule), item),
    );
  }
  return next;
}
