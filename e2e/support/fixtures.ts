import { test as base, expect } from "@playwright/test";

// Stand-in for Calendly's widget.js: records each call in window.__calendly and draws the badge,
// popup and inline frame as plain elements, so the tests never reach calendly.com.
export const STUB = `
window.__calendly = window.__calendly || [];
window.Calendly = {
  initBadgeWidget(o) {
    window.__calendly.push(["badge", o]);
    // Like the real widget.js: a new badge replaces the one it made before.
    if (window.__badge) window.__badge.parentNode.removeChild(window.__badge);
    const w = (window.__badge = document.createElement("div"));
    w.className = "calendly-badge-widget";
    const c = document.createElement("div");
    c.className = "calendly-badge-content";
    c.setAttribute("role", "button");
    c.tabIndex = 0;
    c.textContent = o.text;
    c.style.cssText = "position:fixed;z-index:9999;bottom:15px;right:20px;padding:12px;background:" + o.color + ";color:" + o.textColor;
    c.onclick = () => window.Calendly.initPopupWidget({ url: o.url });
    c.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); c.onclick(); } };
    w.appendChild(c);
    // Like the real widget.js: the badge goes in as the first element of <body>.
    document.body.insertBefore(w, document.body.firstChild);
  },
  initPopupWidget(o) {
    window.__calendly.push(["popup", o]);
    const d = document.createElement("div");
    d.className = "calendly-overlay";
    d.appendChild(document.createElement("iframe"));
    document.body.appendChild(d);
  },
  initInlineWidget(o) {
    window.__calendly.push(["inline", { url: o.url }]);
    const f = document.createElement("iframe");
    f.title = "Calendly scheduler (stub)";
    // A loaded page without a dark scheme, like Calendly's: browsers paint a backdrop only behind a real page.
    f.srcdoc = "<!doctype html><title>Stub</title><p>Stub</p>";
    // Calendly's real frame is 100% of its parent's size.
    f.width = "100%";
    f.height = "100%";
    o.parentElement.appendChild(f);
  },
};`;

export type CalendlyCall = [string, { url: string; color?: string; textColor?: string; text?: string; branding?: boolean }];

export const test = base.extend<{ calendlyRequests: string[]; cspViolations: string[] }>({
  // Every test fails if the page reports a Content Security Policy violation.
  cspViolations: [
    async ({ page }, provide) => {
      const seen: string[] = [];
      await page.exposeFunction("__reportCsp", (v: string) => seen.push(v));
      await page.addInitScript(() =>
        document.addEventListener("securitypolicyviolation", (e) =>
          (window as unknown as { __reportCsp(v: string): void }).__reportCsp(`${e.violatedDirective} ${e.blockedURI} ${e.sourceFile}:${e.lineNumber}`),
        ),
      );
      page.on("console", (m) => {
        if (/Content Security Policy|Refused to (execute|load|apply)/i.test(m.text())) seen.push(m.text());
      });
      await provide(seen);
      expect(seen, "Content Security Policy violations").toEqual([]);
    },
    { auto: true },
  ],
  calendlyRequests: async ({ page }, provide) => {
    const seen: string[] = [];
    await page.route(/calendly\.com/, async (route) => {
      const url = route.request().url();
      seen.push(url);
      if (url.endsWith("/widget.js")) return route.fulfill({ contentType: "text/javascript", body: STUB });
      if (url.endsWith("/widget.css")) return route.fulfill({ contentType: "text/css", body: "" });
      return route.abort();
    });
    // Fonts and anything else off the machine are blocked too.
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)(?!.*calendly\.com)/, (route) => route.abort());
    await provide(seen);
  },
});

export const calendlyCalls = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { __calendly?: CalendlyCall[] }).__calendly ?? []);

export { expect };
