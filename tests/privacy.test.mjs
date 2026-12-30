// The privacy page has to stay true of the code. Design: docs/privacy-page.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

test("every page links to the privacy page, which names who learns something and how to undo it", () => {
  for (const p of ["index.html", "contact/index.html", "404.html"]) assert.match(read(`out/${p}`), /<a [^>]*href="\/privacy\/"/, p);
  const page = read("out/privacy/index.html").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  for (const s of ["Google Analytics", "cookies", "Cookie choice", "Calendly", "HostGator", "Global Privacy Control"]) assert.ok(page.includes(s), `the page lacks "${s}"`);
  assert.match(read("out/privacy/index.html"), /href="https:\/\/policies\.google\.com\/technologies\/partner-sites"/);
});

// Only these files may store or send something. A new one means: change the page and docs/privacy-page.md too.
const allowed = {
  "lib/theme.ts": ["localStorage"],
  "lib/motion.ts": ["localStorage"],
  "lib/analytics.ts": ["localStorage", "document.cookie", "https://www.googletagmanager.com"],
  "components/CookieButton.tsx": ["sessionStorage"], // For one reload.
  "lib/calendly.ts": ["https://assets.calendly.com"],
};

test("no other code stores or sends something, and the page counts what stays in the browser", () => {
  const files = readdirSync(new URL("src/", root), { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !/samples|content/.test(f));
  for (const f of files) {
    const code = read(`src/${f}`).replace(/^\s*(\/\/|\/?\*).*$/gm, "");
    const used = code.match(/localStorage|sessionStorage|indexedDB|cookieStore|document\.cookie|\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket|EventSource|https:\/\/(assets|www\.googletagmanager)[\w.]+/g) ?? [];
    assert.deepEqual([...new Set(used)].filter((u) => !allowed[f]?.includes(u)), [], `${f} stores or sends something new: does the privacy page say so?`);
  }
  const kept = Object.keys(allowed).filter((f) => allowed[f].includes("localStorage"));
  assert.equal(kept.length, 3);
  for (const f of kept) assert.equal((read(`src/${f}`).match(/STORAGE_KEY = "/g) ?? []).length, 1, `${f} keeps one thing`);
  assert.match(read("out/privacy/index.html"), /remembers three things/);
});
