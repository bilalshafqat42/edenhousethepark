/*
 * True when an image address points at an SVG file, also when the address
 * carries a query or hash (".../qr.svg?v=2"). SVGs skip the image
 * optimiser, which refuses them.
 */
export const isSvg = (src) => /\.svg(?:[?#]|$)/i.test(String(src ?? ""));
