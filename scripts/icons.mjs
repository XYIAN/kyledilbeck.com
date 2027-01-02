// Draws every icon of the site from src/content/mark.ts: npm run icons. Design: docs/icon-and-link-pictures.md.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { markSvg } from "../src/content/mark.ts";
import { color } from "../src/lib/palette.ts";

/** Between navy and light blue: a browser without SVG icons shows it on a light and on a dark tab bar. */
const BOTH = "#4a80e0";

const png = (svg, size) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** An .ico file is a short table and then the PNG files. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let from = head.length;
  pictures.forEach(({ size, file }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(file.length, at + 8);
    head.writeUInt32LE(from, at + 12);
    from += file.length;
  });
  return Buffer.concat([head, ...pictures.map((p) => p.file)]);
}

/** Path and contents of each file. */
export async function drawIcons() {
  const [day, night, ground] = [color("light", "text-primary"), color("dark", "accent-text"), color("dark", "page-background")];
  const home = markSvg({ css: `path{fill:${night}}`, tall: 0.64, ground });
  // Android may cut all but the circle in the middle, four fifths as wide as the icon.
  const cut = markSvg({ css: `path{fill:${night}}`, tall: 0.56, ground });
  // At 16 pixels the thin lines of the letters would fade away in one middle blue, so there they are thicker.
  const plain = (size) => markSvg({ css: `path{fill:${BOTH};stroke:${BOTH};stroke-width:${size === 16 ? 3.5 : 0}}`, tall: 0.94 });
  return [
    ["src/app/icon.svg", Buffer.from(markSvg({ css: `path{fill:${day}}@media(prefers-color-scheme:dark){path{fill:${night}}}`, tall: 0.96 }))],
    ["src/app/favicon.ico", ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, file: await png(plain(size), size) }))))],
    ["src/app/apple-icon.png", await png(home, 180)],
    ["public/icons/icon-192.png", await png(home, 192)],
    ["public/icons/icon-512.png", await png(home, 512)],
    ["public/icons/maskable-512.png", await png(cut, 512)],
  ];
}

// Runs only when called as a script (the tests import drawIcons).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  for (const [path, file] of await drawIcons()) {
    const to = join(import.meta.dirname, "..", path);
    await mkdir(dirname(to), { recursive: true });
    await writeFile(to, file);
    console.log(`${path}: ${file.length} bytes`);
  }
