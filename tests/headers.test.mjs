// Response headers come from public/_headers and netlify.toml; each must be defined in one place.
import assert from "node:assert/strict";
import { test } from "node:test";
import { allHeaderRules, duplicateHeaders, headersFor, parseNetlifyToml } from "../scripts/headers.mjs";

const rules = allHeaderRules();
const paths = ["/", "/contact/", "/booking/", "/no-such-page/", "/_next/static/chunks/x.js"];

test("no header is defined in two places", () => {
  assert.deepEqual(duplicateHeaders(rules, paths), []);
});

test("every page gets the intended security headers, once each", () => {
  for (const path of ["/", "/no-such-page/"]) {
    const h = headersFor(rules, path);
    assert.equal(h["Strict-Transport-Security"], "max-age=31536000", path);
    assert.equal(h["X-Content-Type-Options"], "nosniff", path);
    assert.equal(h["X-Frame-Options"], "DENY", path);
    assert.equal(h["Referrer-Policy"], "strict-origin-when-cross-origin", path);
    assert.equal(h["Permissions-Policy"], "camera=(), microphone=(), geolocation=()", path);
    // A build on Netlify is a copy of the live site (HostGator); remove if the site ever moves there.
    assert.equal(h["X-Robots-Tag"], "noindex", path);
    assert.match(h["Content-Security-Policy"], /frame-ancestors 'none'/, path);
  }
});

test("the netlify.toml reader understands [[headers]] tables", () => {
  const r = parseNetlifyToml('[build]\n  publish = "out"\n\n[[headers]]\n  for = "/*"\n  [headers.values]\n    X-A = "1"\n    # note\n    X-B = "two; three"\n');
  assert.deepEqual(r, [{ source: "netlify.toml", pattern: "/*", headers: { "X-A": "1", "X-B": "two; three" } }]);
});
