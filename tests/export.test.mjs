// Checks the static export in `out/`. Run `npm run build` first.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../out/${p}`, import.meta.url), "utf8");
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ");

test("every route is exported as its own HTML file", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html", "portfolio/gatewright/index.html", "portfolio/motion-lab/index.html", "portfolio/pharos/index.html", "portfolio/beak-mode/index.html", "portfolio/xy-color-lab/index.html", "booking/index.html", "built/index.html", "privacy/index.html", "meeting-confirmation/index.html", "404.html"]) {
    assert.ok(existsSync(new URL(`../out/${p}`, import.meta.url)), `${p} is missing`);
  }
});

test("home page is prerendered with the main sections", () => {
  const home = text(read("index.html"));
  for (const s of ["Kyle Dilbeck", "About me", "Experience", "My skills", "CPT Group", "Yamaha Motor", "Testimonials"]) {
    assert.ok(home.includes(s), `home page lacks "${s}"`);
  }
});

// Each support link opens the service it names, and one without an address is not shown.
test("the support button only shows links that work", () => {
  const hosts = { GitHub: "https://github.com/sponsors/XYIAN", Stripe: "https://buy.stripe.com/" };
  const source = readFileSync(new URL("../src/content/site.ts", import.meta.url), "utf8").match(/support: \[([\s\S]*?)\]/)[1];
  const ways = [...source.matchAll(/label: "(\w+)", href: "([^"]*)"/g)].map(([, label, href]) => ({ label, href }));
  assert.deepEqual(ways.map((w) => w.label), Object.keys(hosts));
  const home = read("index.html");
  for (const { label, href } of ways.filter((w) => w.href)) {
    assert.ok(href.startsWith(hosts[label]), `${label} points to ${href}`);
    assert.doesNotMatch(href, /\/test_/, "a Stripe test link takes no real money");
    assert.ok(home.includes(`href="${href}"`), `${label} is not on the page`);
  }
  assert.equal(home.includes("Support my work"), ways.some((w) => w.href));
});

// Guards the privacy problems found on the old WordPress page.
test("no age, no phone number, one contact address", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html", "portfolio/gatewright/index.html", "portfolio/motion-lab/index.html", "portfolio/pharos/index.html", "portfolio/beak-mode/index.html", "portfolio/xy-color-lab/index.html", "booking/index.html", "built/index.html", "privacy/index.html", "meeting-confirmation/index.html"]) {
    const t = text(read(p));
    assert.doesNotMatch(t, /\bAge\s*:/i, `${p} shows an age`);
    assert.doesNotMatch(t, /\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/, `${p} shows a phone number`);
    assert.doesNotMatch(t, /Kyle@kyledilbeck\.com/i, `${p} shows the retired address`);
  }
});

// The CPT and XYIAN entries carry the text Kyle approved for the live site on 2026-12-23, and the
// resume link points at the XYIAN/Resume release.
test("CPT and XYIAN roles match the live site, and the resume link its release", () => {
  const home = read("index.html");
  const t = text(home).replace(/\s+/g, " ");
  assert.doesNotMatch(home, /data-pending="true"/, "a role is still a placeholder");
  assert.match(t, /Sr\. Software Engineer · CPT Group Inc\./);
  assert.doesNotMatch(t, /Lead developer/i, "not the title in the resume");
  assert.ok(t.includes("Founder &amp; Tech Consultant · XYIAN Software"));
  assert.ok(t.includes("My primary full-time role is at CPT Group Inc."));
  assert.doesNotMatch(t, /open to full-time/i);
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
  const skills = home.slice(home.indexOf("Tools I use"), home.indexOf("See for yourself"));
  assert.doesNotMatch(skills, /\d+\s*%/);
  assert.equal(skills.split("TypeScript").length - 1, 1, "TypeScript appears more than once");
});

// Kyle's Calendly booking, carried over from the WordPress site.
test("Book a Call links to Calendly on every page, and the HTML does not load Calendly", () => {
  for (const p of ["index.html", "contact/index.html", "portfolio/index.html"]) {
    const html = read(p);
    assert.match(html, /<a[^>]+href="https:\/\/calendly\.com\/xyian"[^>]*data-booking="calendly"[^>]*>Book a Call<\/a>/, `${p} lacks the booking link`);
    assert.doesNotMatch(html, /<(script|link)\b[^>]*assets\.calendly\.com/, `${p} loads Calendly before any click`);
  }
  assert.match(text(read("contact/index.html")), /calendly\.com\/xyian/);
});

test("the portrait is on the home page and shipped images carry no metadata", () => {
  assert.match(read("index.html"), /<img[^>]+alt="Portrait of Kyle Dilbeck"/);
  const dir = new URL("../out/images/", import.meta.url);
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
  assert.ok(files.length > 0, "no images exported");
  for (const f of files) {
    const bytes = readFileSync(f).toString("latin1");
    assert.doesNotMatch(bytes, /Exif|GPS|xmpmeta|photoshop/i, `${f} still carries metadata`);
  }
});

// The WordPress badge (Calendly.initBadgeWidget) is kept, in the theme's colours, and loads after the page.
test("Calendly's badge is set up in the client bundle, not in the HTML", () => {
  const dir = new URL("../out/_next/static/chunks/", import.meta.url);
  const js = readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => readFileSync(new URL(f, dir), "utf8")).join("\n");
  assert.match(js, /initBadgeWidget/);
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

const pages = ["index.html", "portfolio/index.html", "portfolio/gatewright/index.html", "portfolio/motion-lab/index.html", "portfolio/pharos/index.html", "portfolio/beak-mode/index.html", "portfolio/xy-color-lab/index.html", "contact/index.html", "booking/index.html", "built/index.html", "privacy/index.html", "meeting-confirmation/index.html"];

test("robots, sitemap and canonical links agree with the exported pages", () => {
  assert.match(read("robots.txt"), /Sitemap: https:\/\/kyledilbeck\.com\/sitemap\.xml/);
  const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs.sort(), ["https://kyledilbeck.com/", "https://kyledilbeck.com/booking/", "https://kyledilbeck.com/built/", "https://kyledilbeck.com/contact/", "https://kyledilbeck.com/portfolio/", "https://kyledilbeck.com/portfolio/beak-mode/", "https://kyledilbeck.com/portfolio/gatewright/", "https://kyledilbeck.com/portfolio/motion-lab/", "https://kyledilbeck.com/portfolio/pharos/", "https://kyledilbeck.com/portfolio/xy-color-lab/", "https://kyledilbeck.com/privacy/"]);
  // Each page's own link-preview data: og:url, og:title and Twitter title name that page, not the
  // home page; indexable pages have a canonical link, noindex pages and the 404 page have none.
  const expected = {
    "index.html": { url: "https://kyledilbeck.com/", title: "Kyle Dilbeck | Senior Software Engineer", canonical: true },
    "portfolio/index.html": { url: "https://kyledilbeck.com/portfolio/", title: "Portfolio | Kyle Dilbeck", canonical: true },
    "portfolio/gatewright/index.html": { url: "https://kyledilbeck.com/portfolio/gatewright/", title: "Gatewright | Kyle Dilbeck", canonical: true },
    "portfolio/motion-lab/index.html": { url: "https://kyledilbeck.com/portfolio/motion-lab/", title: "Motion Lab | Kyle Dilbeck", canonical: true },
    "portfolio/pharos/index.html": { url: "https://kyledilbeck.com/portfolio/pharos/", title: "Pharos | Kyle Dilbeck", canonical: true },
    "portfolio/beak-mode/index.html": { url: "https://kyledilbeck.com/portfolio/beak-mode/", title: "Beak Mode | Kyle Dilbeck", canonical: true },
    "portfolio/xy-color-lab/index.html": { url: "https://kyledilbeck.com/portfolio/xy-color-lab/", title: "XY Color Lab | Kyle Dilbeck", canonical: true },
    "contact/index.html": { url: "https://kyledilbeck.com/contact/", title: "Contact | Kyle Dilbeck", canonical: true },
    "booking/index.html": { url: "https://kyledilbeck.com/booking/", title: "Booking | Kyle Dilbeck", canonical: true },
    "built/index.html": { url: "https://kyledilbeck.com/built/", title: "How this site is built | Kyle Dilbeck", canonical: true },
    "privacy/index.html": { url: "https://kyledilbeck.com/privacy/", title: "Privacy | Kyle Dilbeck", canonical: true },
    "meeting-confirmation/index.html": { url: "https://kyledilbeck.com/meeting-confirmation/", title: "Meeting confirmation | Kyle Dilbeck", canonical: false },
  };
  const tag = (html, re) => html.match(re)?.[1];
  for (const p of pages) {
    const html = read(p);
    const want = expected[p];
    assert.equal(tag(html, /<meta property="og:url" content="([^"]+)"/), want.url, `${p} og:url`);
    assert.equal(tag(html, /<meta property="og:title" content="([^"]+)"/), want.title, `${p} og:title`);
    assert.equal(tag(html, /<meta name="twitter:title" content="([^"]+)"/), want.title, `${p} twitter:title`);
    assert.equal(tag(html, /<title>([^<]+)<\/title>/), want.title, `${p} <title>`);
    assert.equal(tag(html, /<link rel="canonical" href="([^"]+)"/), want.canonical ? want.url : undefined, `${p} canonical`);
    // A project page has its own picture: tests/project-pages.test.mjs.
    const picture = p.startsWith("portfolio/") && p !== "portfolio/index.html" ? `${want.url}share.jpg` : "https://kyledilbeck.com/opengraph-image.png";
    assert.equal(tag(html, /<meta property="og:image" content="([^"]+)"/), picture, `${p} og:image`);
    assert.equal((html.match(/<meta property="og:image"/g) ?? []).length, 1, `${p} has one og:image`);
    assert.equal(tag(html, /<meta name="twitter:image" content="([^"]+)"/), picture, `${p} twitter:image`);
  }
  const notFound = read("404.html");
  assert.doesNotMatch(notFound, /<link rel="canonical"/, "404 canonical");
  assert.doesNotMatch(notFound, /<meta property="og:url"/, "404 og:url");
  const png = readFileSync(new URL("../out/opengraph-image.png", import.meta.url));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test("home page carries schema.org Person data with no phone number", () => {
  const m = read("index.html").match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, "no JSON-LD");
  const data = JSON.parse(m[1]);
  assert.equal(data["@type"], "Person");
  assert.equal(data.name, "Kyle Dilbeck");
  assert.ok(!("telephone" in data));
});

// Google Search Console checks this file again and again; without it Kyle loses access there.
test("Google's ownership file is in the build, word for word", () => {
  const name = "googlee6662c5af15409b8.html";
  assert.equal(read(name).trim(), `google-site-verification: ${name}`);
});

test("old WordPress URLs have redirects", () => {
  const r = read("_redirects");
  for (const from of ["/wp-content/uploads/2025/02/KyleDilbeck_Resume_2025.pdf", "/wp-content/uploads/2025/02/KyleDilbeck_Resume_Feb2025.pdf", "/sample-page/"]) {
    assert.ok(r.includes(from), `no redirect for ${from}`);
  }
});

// Basic accessibility checks that do not need a browser.
test("pages have a language, one h1, image alt text and named links", () => {
  for (const p of [...pages, "404.html"]) {
    const html = read(p);
    assert.match(html, /<html lang="en"/, `${p} lang`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${p} should have exactly one h1`);
    for (const img of html.match(/<img[^>]*>/g) ?? []) assert.match(img, /\salt="[^"]+"/, `${p} image without alt`);
    for (const a of html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? []) {
      assert.ok(text(a).trim() || /aria-label="[^"]+"/.test(a), `${p} link without a name: ${a.slice(0, 80)}`);
    }
  }
});

// Content Security Policy: per-page script hashes, no 'unsafe-inline' for scripts (scripts/csp.mjs).
test("every page carries a hash-based script policy that covers all its inline scripts", async () => {
  const { inlineScripts, sha256 } = await import("../scripts/csp.mjs");
  for (const p of [...pages, "404.html"]) {
    const html = read(p);
    const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"\/>/);
    assert.ok(m, `${p} has no CSP meta tag`);
    assert.ok(html.indexOf(m[0]) < html.indexOf("<script"), `${p}: the CSP must come before the first script`);
    const scriptSrc = m[1].split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src"));
    assert.doesNotMatch(scriptSrc, /'unsafe-inline'|'unsafe-eval'/, `${p} script-src`);
    const scripts = inlineScripts(html);
    assert.ok(scripts.length > 0, `${p}: expected Next.js inline scripts`);
    for (const s of scripts) assert.ok(scriptSrc.includes(sha256(s)), `${p}: inline script not hashed: ${s.slice(0, 60)}`);
  }
  const headerLines = read("_headers").split("\n").filter((l) => !l.trim().startsWith("#"));
  assert.doesNotMatch(headerLines.join("\n"), /script-src|'unsafe-inline'/);
});
