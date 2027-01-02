// The mark of the site: the two letters of Kyle's own logo, as outlines in a box of `width` by `height`. The icons and the link
// pictures are drawn from it. To change it: docs/icon-and-link-pictures.md.
export const mark = {
  width: 58.25,
  height: 83.77,
  paths: [
    // K
    "M 45.34 46.8 L 44.83 46.36 C 43.38 47.6 41.7 46.65 40.68 45.49 C 38.06 42.65 35.08 31.37 33.7 27.29 C 32.38 23.43 30.06 20.09 25.04 20.09 C 23.5 20.09 22.12 20.45 20.81 20.96 L 34.42 6.4 C 35.59 5.24 36.75 4.08 37.91 2.91 C 39.3 1.53 40.03 0.58 42.28 0.65 L 42.28 0 L 30.13 0 L 30.13 0.65 C 32.09 0.58 33.11 0.58 33.91 2.11 C 33.99 2.18 34.06 2.4 34.13 2.62 C 34.72 3.93 34.06 4.8 33.18 5.75 L 17.17 22.85 C 15.14 24.96 13.39 26.78 11.57 29.18 L 11.57 10.33 C 11.57 2.62 13.1 0.51 16.23 0.65 L 16.23 0 L 0 0 L 0 0.65 C 3.13 0.51 4.65 2.62 4.65 10.33 L 4.65 39.52 C 4.65 47.24 3.13 49.27 0 49.13 L 0 49.78 L 16.23 49.78 L 16.23 49.13 C 13.1 49.27 11.57 47.24 11.57 39.52 L 11.57 31.51 C 12.59 30.06 13.9 28.38 15.35 26.93 C 20.38 22.05 24.89 21.91 27.22 28.46 C 29.04 33.41 30.42 40.47 33.04 45.27 C 34.42 47.89 36.53 49.78 40.1 49.78 C 42.21 49.78 44.32 48.91 45.34 46.8 Z",
    // D
    "M 15.45 83.77 L 34.37 83.77 C 46.24 83.77 58.25 79.91 58.25 58.59 C 58.25 37.19 46.09 33.98 34.37 33.98 L 15.45 33.98 L 15.45 34.64 C 18.58 34.5 20.1 36.6 20.1 44.32 L 20.1 73.51 C 20.1 81.22 18.58 83.26 15.45 83.11 Z M 27.02 35.3 L 36.41 35.3 C 46.24 35.3 51.33 44.83 51.33 58.59 C 51.33 72.34 46.45 82.46 36.41 82.46 L 27.02 82.46 Z",
  ],
};

/** The mark as an SVG, in the middle of a square. `tall`: how much of the square's height it takes. `css` colors it. */
export function markSvg({ css, tall, ground }: { css: string; tall: number; ground?: string }) {
  const side = Math.round((mark.height / tall) * 100) / 100;
  const [x, y] = [(mark.width - side) / 2, (mark.height - side) / 2].map((v) => Math.round(v * 100) / 100);
  const under = ground ? `<rect x="${x}" y="${y}" width="${side}" height="${side}" fill="${ground}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${side} ${side}"><style>${css}</style>${under}${mark.paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
}
