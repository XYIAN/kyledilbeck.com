// Post-build step: gives every exported page a Content Security Policy whose script-src lists the
// SHA-256 hash of each inline script on that page, so 'unsafe-inline' is not needed for scripts.
// A static export cannot use nonces (there is no server to mint one per request), and the inline
// scripts differ per page, so the policy goes into each page as a <meta http-equiv> tag, placed
// before any script. Directives a <meta> policy cannot carry (frame-ancestors) stay in _headers.
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { projects } from "../src/content/projects.ts";

const out = join(import.meta.dirname, "..", "out");

// Script types the browser does not execute (data blocks) are not subject to script-src.
const DATA_TYPES = /^(application\/(ld\+)?json|application\/json|text\/plain)$/i;

export function inlineScripts(html) {
  const found = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = attrs.match(/\btype\s*=\s*"([^"]*)"/i)?.[1];
    if (type && DATA_TYPES.test(type)) continue;
    found.push(m[2]);
  }
  return found;
}

export const sha256 = (text) => `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;

// The live apps (docs/live-projects.md). On every page: a visitor who comes from another page of this site keeps the policy of the first.
const apps = [...new Set(projects.flatMap((p) => (p.page?.live ? new URL(p.page.live.url).origin : [])))];

export function policy(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(" ")} https://assets.calendly.com https://www.googletagmanager.com`.replace(/\s+/g, " "),
    "style-src 'self' 'unsafe-inline' https://assets.calendly.com",
    "img-src 'self' data: https://assets.calendly.com https://*.google-analytics.com https://www.googletagmanager.com",
    "font-src 'self'",
    // Google Analytics (src/lib/analytics.ts).
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
    ["frame-src https://calendly.com", ...apps].join(" "),
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

// Runs only when called as a script (the tests import the helpers above).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let pages = 0;
  for await (const file of htmlFiles(out)) {
    const html = await readFile(file, "utf8");
    if (html.startsWith("google-site-verification: ")) continue; // Google's ownership file: one line of text, not a page.
    if (html.includes('http-equiv="Content-Security-Policy"')) throw new Error(`${file} already has a CSP meta tag`);
    const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(inlineScripts(html).map(sha256))}"/>`;
    // Right after <meta charSet>, which Next.js always emits first in <head>, and before any script.
    const charset = /<head>(<meta charSet="utf-8"\/>)?/;
    if (!charset.test(html)) throw new Error(`${file} has no <head>`);
    await writeFile(file, html.replace(charset, (m) => `${m}${meta}`));
    pages++;
  }
  console.log(`csp: hashed inline scripts on ${pages} pages`);
}
