// Checks the static export in `out/`. Run `npm run build` first.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../out/${p}`, import.meta.url), "utf8");
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ");

test("every route is exported as its own HTML file", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html", "booking/index.html", "meeting-confirmation/index.html", "404.html"]) {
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
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html", "booking/index.html", "meeting-confirmation/index.html"]) {
    const t = text(read(p));
    assert.doesNotMatch(t, /\bAge\s*:/i, `${p} shows an age`);
    assert.doesNotMatch(t, /\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/, `${p} shows a phone number`);
    assert.doesNotMatch(t, /Kyle@kyledilbeck\.com/i, `${p} shows the retired address`);
  }
});

// The CPT entry carries the five sentences Kyle approved for the resume, and the resume link points
// at the XYIAN/Resume release.
test("CPT role and resume link match the published resume", () => {
  const home = read("index.html");
  const t = text(home).replace(/\s+/g, " ");
  assert.doesNotMatch(home, /data-pending="true"/, "a role is still a placeholder");
  assert.match(t, /Sr\. Software Engineer · CPT Group/);
  assert.match(t, /Jul 2025 to Present/);
  for (const s of ["five-person team", "100+ clean per-site repositories", "seven screens", "automated Jira reporting into Slack"]) {
    assert.ok(t.includes(s), `CPT wording lacks "${s}"`);
  }
  assert.match(home, /href="https:\/\/github\.com\/XYIAN\/Resume\/releases\/latest\/download\/Kyle-Dilbeck-Resume\.pdf"/);
  assert.match(t, /May 2021/);
});

// The old page listed TypeScript and Java twice with different self-ratings.
test("skills are listed once and without percentage ratings", () => {
  const home = text(read("index.html"));
  const skills = home.slice(home.indexOf("Tools I use"), home.indexOf("Education"));
  assert.doesNotMatch(skills, /\d+\s*%/);
  assert.equal(skills.split("TypeScript").length - 1, 1, "TypeScript appears more than once");
});

// Kyle's Calendly booking, carried over from the WordPress site.
test("Book a Call links to Calendly on every page, and the HTML does not load Calendly", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html"]) {
    const html = read(p);
    assert.match(html, /<a[^>]+href="https:\/\/calendly\.com\/xyian"[^>]*data-booking="calendly"[^>]*>Book a Call<\/a>/, `${p} lacks the booking link`);
    assert.doesNotMatch(html, /assets\.calendly\.com/, `${p} loads Calendly before any click`);
  }
  assert.match(text(read("contact/index.html")), /calendly\.com\/xyian/);
});

test("the portrait is on the home page and shipped images carry no metadata", () => {
  assert.match(read("index.html"), /<img[^>]+alt="Portrait of Kyle Dilbeck"/);
  const dir = new URL("../out/images/", import.meta.url);
  const files = readdirSync(dir);
  assert.ok(files.length > 0, "no images exported");
  for (const f of files) {
    const bytes = readFileSync(new URL(f, dir)).toString("latin1");
    assert.doesNotMatch(bytes, /Exif|GPS|xmpmeta|photoshop/i, `${f} still carries metadata`);
  }
});

// The WordPress badge (Calendly.initBadgeWidget) is kept, with its colours, and loads after the page.
test("Calendly's badge is set up in the client bundle, not in the HTML", () => {
  const dir = new URL("../out/_next/static/chunks/", import.meta.url);
  const js = readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => readFileSync(new URL(f, dir), "utf8")).join("\n");
  assert.match(js, /initBadgeWidget/);
  assert.match(js, /#ffc576/);
  assert.match(js, /requestIdleCallback/);
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html"]) {
    assert.doesNotMatch(read(p), /widget\.js/, `${p} loads Calendly's script up front`);
  }
});

// The WordPress Booking and Meeting confirmation pages keep their URLs.
test("Booking embeds the scheduler lazily and Meeting confirmation is not indexed", () => {
  const booking = read("booking/index.html");
  assert.match(booking, /data-booking-inline="calendly"/);
  assert.match(booking, /<a[^>]+href="https:\/\/calendly\.com\/xyian"[^>]*>Open my calendar on Calendly<\/a>/);
  assert.doesNotMatch(booking, /widget\.js|calendly-inline-widget/, "the scheduler is in the HTML instead of loading on view");
  const done = read("meeting-confirmation/index.html");
  assert.match(done, /<meta name="robots" content="noindex, follow"/);
  assert.match(text(done), /Thank you for scheduling a meeting/);
});
