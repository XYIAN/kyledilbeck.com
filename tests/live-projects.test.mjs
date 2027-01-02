// A live project on its page. Design: docs/live-projects.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { projects } from "../src/content/projects.ts";

const out = new URL("../out/", import.meta.url);
const pages = readdirSync(out, { recursive: true }).filter((f) => f.endsWith(".html") && !f.startsWith("google"));
const live = projects.flatMap((p) => (p.page?.live ? { name: p.name, slug: p.page.slug, ...p.page.live } : []));

test("a live project names its address, a title and a height", () => {
  assert.ok(live.length > 0);
  for (const p of live) {
    const { protocol, origin, href } = new URL(p.url);
    assert.equal(protocol, "https:", p.name);
    assert.equal(p.url, href, `${p.name}: written as a browser writes it`);
    assert.notEqual(origin, "https://kyledilbeck.com", p.name);
    assert.ok(p.title.includes(p.name), p.name);
    assert.ok(p.height >= 400 && p.height <= 1000, p.name);
  }
});

test("every page allows frames from Calendly and the listed addresses, and from nowhere else", () => {
  const allowed = ["https://calendly.com", ...new Set(live.map((p) => new URL(p.url).origin))];
  assert.ok(pages.length > 10);
  for (const file of pages) {
    const policy = readFileSync(new URL(file, out), "utf8").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
    assert.deepEqual(policy.match(/frame-src ([^;]+)/)[1].split(" "), allowed, file);
  }
});

test("no page comes with the frame in it, and only the project's own page links to the app", () => {
  for (const file of pages) {
    const html = readFileSync(new URL(file, out), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
    assert.doesNotMatch(html, /<iframe/, file);
    for (const p of live) assert.equal(html.includes(`href="${p.url}"`), file === `portfolio/${p.slug}/index.html`, `${file}: ${p.name}`);
  }
});
