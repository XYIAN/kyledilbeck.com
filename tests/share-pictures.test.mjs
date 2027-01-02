// The picture a link shows. Design: docs/icon-and-link-pictures.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import sharp from "sharp";
import { projects } from "../src/content/projects.ts";
import { color } from "../src/lib/palette.ts";

const out = new URL("../out/", import.meta.url);
// "Page not found" is no page to share: it has no address of its own (src/lib/metadata.ts).
const pages = readdirSync(out, { recursive: true }).filter((p) => p.endsWith("index.html") && !/^(404|_not-found)\//.test(p));
const meta = (html, key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
const pictureOf = (p) => meta(readFileSync(new URL(p, out), "utf8"), "og:image");

test("every page names a picture that is there, with the right size and nothing hidden in it", async () => {
  assert.ok(pages.length >= 10);
  for (const p of pages) {
    const html = readFileSync(new URL(p, out), "utf8");
    const url = meta(html, "og:image");
    assert.match(url ?? "", /^https:\/\/kyledilbeck\.com\/(.+\/)?share\.jpg$/, p);
    assert.equal(meta(html, "twitter:image"), url, p);
    assert.deepEqual([meta(html, "og:image:width"), meta(html, "og:image:height"), meta(html, "og:image:type"), meta(html, "twitter:card")], ["1200", "630", "image/jpeg", "summary_large_image"], p);
    for (const key of ["og:title", "og:description", "og:image:alt"]) assert.ok((meta(html, key) ?? "").length > 10, `${p}: ${key}`);
    const file = readFileSync(new URL(new URL(url).pathname.slice(1), out));
    assert.ok(file.length <= 300_000, `${url}: ${file.length} bytes`);
    const m = await sharp(file).metadata();
    assert.deepEqual([m.format, m.width, m.height], ["jpeg", 1200, 630], url);
    for (const hidden of ["exif", "xmp", "iptc", "icc", "comments"]) assert.equal(m[hidden], undefined, `${url} carries ${hidden}`);
  }
});

test("home, the portfolio and each project have a picture of their own", async () => {
  const own = ["index.html", "portfolio/index.html", ...projects.flatMap((p) => (p.page ? [`portfolio/${p.page.slug}/index.html`] : []))];
  const urls = own.map(pictureOf);
  assert.equal(new Set(urls).size, own.length);
  for (const p of pages) if (!own.includes(p)) assert.equal(pictureOf(p), urls[0], p);
  const seen = await Promise.all(urls.map((u) => sharp(readFileSync(new URL(new URL(u).pathname.slice(1), out))).resize(120, 63).raw().toBuffer()));
  for (const [i, a] of seen.entries())
    for (const [j, b] of seen.entries()) if (j > i) assert.ok(a.reduce((sum, v, k) => sum + Math.abs(v - b[k]), 0) / a.length > 4, `${urls[i]} and ${urls[j]} look the same`);
});

test("on a project's picture the name stands left and the address right, both easy to read", async () => {
  const near = (hex) => (p) => [1, 3, 5].every((at, i) => Math.abs(parseInt(hex.slice(at, at + 2), 16) - p[i]) < 40);
  const light = (p) => p.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const { page, name } of projects) {
    if (!page) continue;
    const file = readFileSync(new URL(`portfolio/${page.slug}/share.jpg`, out));
    const part = async (left, top, width, height) => {
      const raw = await sharp(file).extract({ left, top, width, height }).removeAlpha().raw().toBuffer();
      return Array.from({ length: raw.length / 3 }, (_, i) => [...raw.subarray(i * 3, i * 3 + 3)]);
    };
    const [words, mark] = [near(color("dark", "text-primary")), near(color("dark", "accent-text"))];
    const [left, right, between] = [await part(60, 500, 500, 110), await part(780, 520, 360, 90), await part(580, 500, 190, 120)];
    assert.ok(left.filter(words).length > 2000, `${name}: no name at the left`);
    assert.ok(left.filter(mark).length < left.filter(words).length / 10, `${name}: the mark is on the name`);
    assert.ok(right.filter(mark).length > 200, `${name}: no mark at the right`);
    assert.ok(right.filter(words).length > 500, `${name}: no address at the right`);
    assert.equal(between.filter(words).length, 0, `${name}: the two lines touch`);
    const brightest = Math.max(...between.map(light));
    const c = (light([1, 3, 5].map((at) => parseInt(color("dark", "accent-text").slice(at, at + 2), 16))) + 0.05) / (brightest + 0.05);
    assert.ok(c >= 4.5, `${name}: the mark stands out ${c.toFixed(2)} to 1`);
  }
});
