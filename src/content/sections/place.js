/*
 * "A park, restored along the canal": heading, text and a draggable carousel of
 * renders. The second slide opens in the centre. A slide shows a caption
 * only when it has a title.
 */
const R = "/images/renders";

export const PLACE_FIELDS = [
  { key: "heading", label: "Heading", type: "TEXT", defaultValue: "A park, restored along the canal" },
  {
    key: "body",
    label: "Text",
    type: "TEXT",
    long: true,
    defaultValue: "The masterplan honours the original Al Safa Park, with seven low-rise buildings set within private gardens beside the canal.",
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
        image: `${R}/hero-aerial-canal-2876.jpg`,
        alt: "Life along the canal",
        title: "Life along the canal",
        text: "Direct access to the 6.4 km canal promenade, straight from the community.",
        position: "22% 50%",
      },
      {
        image: `${R}/canal-skyline.jpg`,
        alt: "Views to the city",
        title: "Views to the city",
        text: "Open views to the canal, the private gardens and Burj Khalifa.",
        position: "",
      },
      {
        image: `${R}/garden-path.jpg`,
        alt: "Rooted in the greenery",
        title: "Rooted in the greenery",
        text: "Beside Al Safa Park, seven low-rise buildings sit within landscaped private gardens.",
        position: "",
      },
    ],
  },
];
