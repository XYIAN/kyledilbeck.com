// Checks the static export in `out/`. Run `npm run build` first.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../out/${p}`, import.meta.url), "utf8");
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ");

test("every route is exported as its own HTML file", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html", "404.html"]) {
    assert.ok(existsSync(new URL(`../out/${p}`, import.meta.url)), `${p} is missing`);
  }
});

test("home page is prerendered with the main sections", () => {
  const home = text(read("index.html"));
  for (const s of ["Kyle Dilbeck", "About me", "Experience", "My skills", "CPT Group", "Yamaha Motor", "Testimonials"]) {
    assert.ok(home.includes(s), `home page lacks "${s}"`);
  }
});

// Guards the privacy problems found on the old WordPress page.
test("no age, no phone number, one contact address", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html"]) {
    const t = text(read(p));
    assert.doesNotMatch(t, /\bAge\s*:/i, `${p} shows an age`);
    assert.doesNotMatch(t, /\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/, `${p} shows a phone number`);
    assert.doesNotMatch(t, /Kyle@kyledilbeck\.com/i, `${p} shows the retired address`);
  }
});

test("unapproved role wording is not published", () => {
  const home = read("index.html");
  assert.match(home, /data-pending="true"/);
  assert.doesNotMatch(text(home), /five-person|per-site repositories|seven screens/i);
});

// The old page listed TypeScript and Java twice with different self-ratings.
test("skills are listed once and without percentage ratings", () => {
  const home = text(read("index.html"));
  const skills = home.slice(home.indexOf("Tools I use"), home.indexOf("Education"));
  assert.doesNotMatch(skills, /\d+\s*%/);
  assert.equal(skills.split("TypeScript").length - 1, 1, "TypeScript appears more than once");
});
