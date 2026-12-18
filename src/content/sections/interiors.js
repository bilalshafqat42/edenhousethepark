/*
 * "Natural materials, chosen for warmth": heading, text and a draggable
 * carousel of interior renders, built like "A park, restored along the canal".
 * The second slide opens in the centre; a slide shows a caption only when
 * it has a title.
 * TODO(content): the design's interior renders (living and dining room,
 * green marble wall) are not supplied yet; stand-ins are used until they are.
 */
const R = "/images/renders";

export const INTERIORS_FIELDS = [
  { key: "heading", label: "Heading", type: "TEXT", defaultValue: "Natural materials, chosen for warmth" },
  {
    key: "body",
    label: "Text",
    type: "TEXT",
    long: true,
    defaultValue:
      "Architecture by dxb lab and interiors by H&H, in limestone, oak, timber and textured plaster.",
  },
  {
    key: "slides",
    label: "Slides",
    type: "LIST",
    itemLabel: "Slide",
    helperText: "Three or more work best. The caption shows only when the slide has a title.",
    itemFields: [
      { key: "image", label: "Image", type: "IMAGE" },
      { key: "alt", label: "Image description (alt text)", type: "TEXT" },
      { key: "title", label: "Caption title (optional)", type: "TEXT" },
      { key: "text", label: "Caption text (optional)", type: "TEXT", multiline: true },
      { key: "position", label: "Image focus (optional, e.g. 22% 50%)", type: "TEXT" },
    ],
    defaultValue: [
      {
        image: `${R}/canal-skyline.jpg`,
        alt: "Architecture by dxb lab",
        title: "Architecture by dxb lab",
        text: "Seven low-rise buildings defined by natural modernist forms, limestone, warm timber and textured plaster.",
        position: "",
      },
      {
        image: `${R}/bedroom.jpg`,
        alt: "Finishes and kitchens",
        title: "Finishes and kitchens",
        text: "Porcelain tile flooring, natural wood-textured wall panelling, bespoke kitchens and integrated Siemens (or similar) appliances.",
        position: "",
      },
      {
        image: `${R}/marble-corridor.jpg`,
        alt: "Shared interiors",
        title: "Shared interiors",
        text: "Green fusion marble, sculptural seating and atmospheric lighting lend character to the communal interiors.",
        position: "",
      },
      {
        image: `${R}/residents-lounge.jpg`,
        alt: "Interiors by H&H",
        title: "Interiors by H&H",
        text: "Open-grained oak, Crema d’Orcia stone and bronze-accented wardrobes create an elegant residential palette.",
        position: "",
      },
    ],
  },
];
