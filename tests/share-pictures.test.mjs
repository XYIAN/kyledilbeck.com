// The picture a link shows. Design: docs/icon-and-link-pictures.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import sharp from "sharp";
import { projects } from "../src/content/projects.ts";

const out = new URL("../out/", import.meta.url);
const pages = readdirSync(out, { recursive: true }).filter((p) => p.endsWith("index.html"));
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
