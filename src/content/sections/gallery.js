/*
 * Amenities: a centred heading and intro, then a draggable row of cards
 * (image, title, text) running off the right edge of the page.
 * TODO(content): the first two cards use stand-in renders (no lounge or
 * pool render supplied yet), and the third card's title is cut off in the
 * design, so it keeps "The Park At The Centre" until confirmed.
 */
const R = "/images/renders";

export const GALLERY_FIELDS = [
  { key: "eyebrow", label: "Small heading (optional)", type: "TEXT", defaultValue: "" },
  { key: "heading", label: "Heading", type: "TEXT", defaultValue: "Life grows at the park" },
  {
    key: "body",
    label: "Intro text",
    type: "TEXT",
    long: true,
    defaultValue:
      "A car-free park runs through the centre, with pools, wellness and resident spaces across the seven buildings.",
  },
  {
    key: "items",
    label: "Cards",
    type: "LIST",
    itemLabel: "Card",
    helperText: "Images are cropped to 596×376 (landscape). Three show at once on a laptop; the rest are dragged into view.",
    itemFields: [
      { key: "title", label: "Title", type: "TEXT" },
      { key: "text", label: "Text", type: "TEXT", multiline: true },
      { key: "image", label: "Image", type: "IMAGE" },
      { key: "alt", label: "Image description (alt text)", type: "TEXT" },
    ],
    defaultValue: [
      {
        title: "Services on request",
        text: "Private chefs, in-home butlers, housekeeping and home care, arranged à la carte.",
        image: `${R}/arrival-court.jpg`,
        alt: "Services on request",
      },
      {
        title: "Five pools, two for children",
        text: "Three adult swimming pools and two children's pools, complemented by indoor pool lounges and jacuzzis.",
        image: `${R}/garden-path.jpg`,
        alt: "Five pools, two for children",
      },
      {
        title: "Wellness, close to home",
        text: "Treatment suites, saunas, steam rooms and jacuzzis with cold plunge pools.",
        image: `${R}/park-pavilion.jpg`,
        alt: "Wellness, close to home",
      },
      {
        title: "Spaces for residents",
        text: "Residents' lounges, shared working spaces and children's playrooms across the buildings.",
        image: `${R}/residents-lounge.jpg`,
        alt: "Spaces for residents",
      },
      {
        title: "Gyms and movement studios",
        text: "Gyms and movement studios in the buildings, with in-residence personal training on request.",
        image: `${R}/gym.jpg`,
        alt: "Gyms and movement studios",
      },
      {
        title: "Everyday living, looked after",
        text: "A dedicated Eden House team, concierge, valet parking and 24-hour on-property maintenance support.",
        image: `${R}/aerial-canal.jpg`,
        alt: "Everyday living, looked after",
      },
    ],
  },
];
