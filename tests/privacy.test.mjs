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

test("the site keeps nothing in the browser that the privacy page leaves out", () => {
  const files = readdirSync(new URL("src/", root), { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !/samples|content/.test(f));
  const keys = new Set();
  for (const f of files) {
    const code = read(`src/${f}`);
    for (const [, name] of code.matchAll(/(?:local|session)Storage\.setItem\((\w+)/g)) {
      const value = code.match(new RegExp(`const ${name} = "([^"]+)"`))?.[1];
      assert.ok(value, `${f}: what is stored under ${name}?`);
      keys.add(value);
    }
    assert.doesNotMatch(code, /Storage\.setItem\(["'`]|Storage\[|indexedDB/, `${f} stores something this test cannot name`);
  }
  assert.deepEqual([...keys].sort(), ["count-visits", "focus-cookie-choice", "motion", "theme"], "change the privacy page and docs/privacy-page.md too");
});
