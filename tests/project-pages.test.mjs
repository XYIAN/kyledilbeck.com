// A page per project. Design: docs/project-pages.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { projects } from "../src/content/projects.ts";

const read = (p) => readFileSync(new URL(`../out/${p}`, import.meta.url), "utf8");
const words = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const withPage = projects.filter((p) => p.page);

test("Gatewright, Motion Lab, Pharos, Beak Mode and XY Color Lab have a page", () => {
  const slugs = withPage.map((p) => p.page.slug);
  for (const slug of ["gatewright", "motion-lab", "pharos", "beak-mode", "xy-color-lab"]) assert.ok(slugs.includes(slug), slug);
  assert.equal(new Set(slugs).size, slugs.length, "a slug is used twice");
  for (const p of withPage) {
    assert.match(p.page.slug, /^[a-z]+(-[a-z]+)*$/);
    assert.ok("clip" in p.picture, `${p.name}: a page needs a clip`);
    assert.ok(p.page.about.length >= 1 && p.page.about.length <= 2, p.name);
    assert.ok(p.page.shows.length >= 2 && p.page.shows.length <= 4, p.name);
  }
});

test("a page says what the project is, what it shows, and that a private build is not public", () => {
  assert.ok(withPage.length > 0);
  for (const p of withPage) {
    const html = read(`portfolio/${p.page.slug}/index.html`);
    const t = words(html);
    for (const s of [p.blurb, ...p.page.about, ...p.page.shows.flatMap((s) => [s.name, s.text])]) assert.ok(t.includes(s), `${p.name}: ${s}`);
    assert.equal(t.includes("This is a private build, not public yet."), !p.href && !p.page.live, p.name);
    assert.ok(html.includes(`/clips/${p.picture.clip}.webp`), `${p.name}: the still`);
    // Without JavaScript the still is there, and a private build leads nowhere else.
    const main = html.slice(html.indexOf("<main"), html.indexOf("contact-band"));
    if (!p.href) assert.deepEqual([...main.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]), [...(p.page.live ? [p.page.live.url] : []), "/portfolio/"], p.name);
  }
});

test("each card with a page leads there", () => {
  const list = read("portfolio/index.html");
  for (const p of withPage) assert.match(list, new RegExp(`<a [^>]*href="/portfolio/${p.page.slug}/"`), p.name);
});

test("a link to a project page shows that project's own picture", async () => {
  for (const p of withPage) {
    const { slug } = p.page;
    const html = read(`portfolio/${slug}/index.html`);
    const meta = (key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
    const url = meta("og:image");
    assert.equal(url, `https://kyledilbeck.com/portfolio/${slug}/share.jpg`, p.name);
    assert.equal(meta("twitter:image"), url, p.name);
    assert.equal(meta("twitter:card"), "summary_large_image", p.name);
    assert.deepEqual([meta("og:image:width"), meta("og:image:height"), meta("og:image:type")], ["1200", "630", "image/jpeg"], p.name);
    for (const key of ["og:image:alt", "twitter:image:alt"]) assert.ok(meta(key)?.includes(p.name), `${p.name}: ${key}`);

    const share = readFileSync(new URL(`../out/portfolio/${slug}/share.jpg`, import.meta.url));
    const { format, width, height } = await sharp(share).metadata();
    assert.deepEqual([format, width, height], ["jpeg", 1200, 630], p.name);
    assert.ok(share.length <= 300_000, `${p.name}: the share picture has ${share.length} bytes`);
    // In its frame is the whole still of this project, and no other's. The corners of the frame are round.
    const inner = { left: 24, top: 24, width: 736, height: 390 };
    const seen = await sharp(share).extract({ ...inner, left: 208 + inner.left, top: 34 + inner.top }).removeAlpha().raw().toBuffer();
    for (const other of withPage) {
      const clip = fileURLToPath(new URL(`../public/clips/${other.picture.clip}.webp`, import.meta.url));
      const still = await sharp(await sharp(clip).resize(784, 441).toBuffer()).extract(inner).removeAlpha().raw().toBuffer();
      const apart = seen.reduce((sum, v, i) => sum + Math.abs(v - still[i]), 0) / seen.length;
      if (other === p) assert.ok(apart < 6, `${p.name}: the share picture is not its still (${apart.toFixed(1)} apart)`);
      else assert.ok(apart > 8, `${p.name} shows the still of ${other.name} (${apart.toFixed(1)} apart)`);
    }
  }
});
