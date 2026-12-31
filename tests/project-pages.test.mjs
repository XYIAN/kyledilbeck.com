// A page per project. Design: docs/project-pages.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { projects } from "../src/content/projects.ts";

const read = (p) => readFileSync(new URL(`../out/${p}`, import.meta.url), "utf8");
const words = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const withPage = projects.filter((p) => p.page);

test("Gatewright, Motion Lab, Pharos and Beak Mode have a page", () => {
  const slugs = withPage.map((p) => p.page.slug);
  for (const slug of ["gatewright", "motion-lab", "pharos", "beak-mode"]) assert.ok(slugs.includes(slug), slug);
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
    assert.equal(t.includes("This is a private build, not public yet."), !p.href, p.name);
    assert.ok(html.includes(`/clips/${p.picture.clip}.webp`), `${p.name}: the still`);
    // Without JavaScript the still is there, and a private build leads nowhere else.
    const main = html.slice(html.indexOf("<main"), html.indexOf("contact-band"));
    if (!p.href) assert.deepEqual([...main.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]), ["/portfolio/"], p.name);
  }
});

test("each card with a page leads there", () => {
  const list = read("portfolio/index.html");
  for (const p of withPage) assert.match(list, new RegExp(`<a [^>]*href="/portfolio/${p.page.slug}/"`), p.name);
});
