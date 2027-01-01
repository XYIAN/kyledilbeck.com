import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/screen-sizes.md.
const LIVE = "https://kyledilbeck.com";
const sizes = [
  { name: "phone", width: 390, height: 844, touch: true, work: 1, services: 1, badge: "bar" },
  { name: "tablet", width: 768, height: 1024, touch: true, work: 2, services: 2, badge: "bar" },
  { name: "desktop", width: 1440, height: 900, touch: false, work: 2, services: 3, badge: "beside" },
  { name: "ultrawide", width: 2560, height: 1080, touch: false, work: 4, services: 3, badge: "beside" },
] as const;

/** Every page a visitor can reach: those of the sitemap, and the two it leaves out. */
async function pagesOf(page: Page): Promise<string[]> {
  const map = await (await page.request.get("/sitemap.xml")).text();
  const found = [...map.matchAll(/<loc>https:\/\/kyledilbeck\.com([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(found.length).toBeGreaterThan(5);
  return [...found, "/meeting-confirmation/", "/no-such-page/"];
}

/** How many cards stand side by side in the first row of a grid. */
const columns = (page: Page, grid: string) =>
  page.locator(grid).evaluate((g) => {
    const tops = [...g.children].filter((c) => c.checkVisibility()).map((c) => c.getBoundingClientRect().top);
    return tops.filter((t) => Math.abs(t - tops[0]) < 2).length;
  });

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const size of sizes) {
  test.describe(`${size.name}, ${size.width} x ${size.height}`, () => {
    test.beforeEach(({ page }) => page.setViewportSize({ width: size.width, height: size.height }));

    test("no page scrolls sideways, and no line of text runs too wide", async ({ page }) => {
      for (const path of await pagesOf(page)) {
        await page.goto(path);
        const seen = await page.evaluate(() => {
          const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const long: string[] = [];
          for (const e of document.querySelectorAll<HTMLElement>("main p, main li, main dd, footer p")) {
            if (!e.checkVisibility() || ![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim())) continue;
            const range = document.createRange();
            range.selectNodeContents(e);
            const width = Math.max(0, ...[...range.getClientRects()].map((r) => r.width));
            if (width > 48 * rem + 1) long.push(`${Math.round(width)} px: ${e.innerText.slice(0, 40)}`);
          }
          return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, long };
        });
        expect.soft(seen, path).toEqual({ sideways: 0, long: [] });
      }
    });

    test("the cards stand in the number of columns meant for this size", async ({ page }) => {
      await page.goto("/portfolio/?show=all");
      expect(await columns(page, "ul:has(> .work-card)")).toBe(size.work);
      await page.goto("/");
      expect(await columns(page, "#services ul")).toBe(size.services);
    });

    test("the page stands in the middle, and the background and the top bar fill the screen", async ({ page }) => {
      await page.goto("/portfolio/");
      const seen = await page.evaluate(() => {
        const at = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const main = at("main");
        return { body: at("body").width, bar: at(".site-header").width, screen: document.documentElement.clientWidth, main: main.width, off: Math.abs(main.left - (document.documentElement.clientWidth - main.right)) };
      });
      expect(seen.body).toBe(seen.screen);
      expect(seen.bar).toBe(seen.screen);
      expect(seen.main).toBeLessThanOrEqual(1024);
      expect(seen.off).toBeLessThanOrEqual(1);
    });

    if (size.name === "ultrawide")
      test("the middle two of four cards stand in line with the heading, as large as on a desktop, and clear of Book a Call", async ({ page }) => {
        const boxes = () => page.locator(".work-card:visible").evaluateAll((all) => all.slice(0, 4).map((c) => c.getBoundingClientRect()).map(({ left, right, width }) => ({ left, right, width })));
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto("/portfolio/");
        const desktop = (await boxes())[0].width;
        // The narrowest screen with four, and the one most of these tests use.
        for (const width of [2304, 2560]) {
          await page.setViewportSize({ width, height: 1080 });
          expect(await columns(page, "ul:has(> .work-card)")).toBe(4);
          const [first, second, third, fourth] = await boxes();
          for (const card of [first, second, third, fourth]) expect(Math.abs(card.width - desktop)).toBeLessThan(1);
          const line = await page.locator(".site-header .page-shell").evaluate((e) => {
            const [box, style] = [e.getBoundingClientRect(), getComputedStyle(e)];
            return { left: box.left + parseFloat(style.paddingLeft), right: box.right - parseFloat(style.paddingRight) };
          });
          expect(Math.abs(second.left - line.left)).toBeLessThan(1);
          expect(Math.abs(third.right - line.right)).toBeLessThan(1);
          expect(first.left).toBeGreaterThan(0);
          expect(fourth.right).toBeLessThanOrEqual((await page.locator(".calendly-badge-content").boundingBox())!.x);
        }
        await page.setViewportSize({ width: 2303, height: 1080 });
        expect(await columns(page, "ul:has(> .work-card)")).toBe(2);
      });

    if (size.touch)
      test("everything to press is at least 44 px each way", async ({ page }) => {
        for (const path of await pagesOf(page)) {
          await page.goto(path);
          const small = await page.evaluate(() => {
            const found = new Set<string>();
            for (const e of document.querySelectorAll<HTMLElement>("a, button, summary, select, input, [role=button]")) {
              if (!e.checkVisibility({ visibilityProperty: true }) || e.closest(".calendly-badge-widget, .skip-link")) continue;
              // A link in a sentence is excepted: there are words beside it.
              const beside = [...(e.parentElement?.childNodes ?? [])].some((n) => n !== e && n.nodeType === 3 && /\w/.test(n.nodeValue!));
              if (e.tagName === "A" && beside) continue;
              // A card that is one link, and a label around a field, count as a whole.
              const box = ((e.matches(".card-link") && e.closest(".card, .panel, .card-lift")) || e.closest("label") || e).getBoundingClientRect();
              if (box.width && Math.min(box.width, box.height) < 43.9) found.add(`${(e.innerText || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 40)}: ${Math.round(box.width)} x ${Math.round(box.height)}`);
            }
            return [...found];
          });
          expect.soft(small, path).toEqual([]);
        }
      });

    for (const asked of [false, true])
      test(`Book a Call covers no words and no control${asked ? " while the question about cookies is open" : ""}`, async ({ page, baseURL }) => {
        if (asked) await page.route(`${LIVE}/**`, async (route) => route.fulfill({ response: await route.fetch({ url: route.request().url().replace(LIVE, baseURL!) }) }));
        for (const path of ["/", "/portfolio/", "/contact/"]) {
          await page.goto(`${asked ? LIVE : ""}${path}`);
          const badge = page.locator(".calendly-badge-content");
          await expect(badge).toBeVisible();
          // The size of Calendly's own badge, which the stand-in does not copy.
          await badge.evaluate((e) => Object.assign((e as HTMLElement).style, { width: "136px", height: "45px", boxSizing: "border-box" }));
          if (asked) await expect(page.locator(".consent")).toBeVisible();
          const covered = await page.evaluate(async () => {
            const b = document.querySelector(".calendly-badge-content")!.getBoundingClientRect();
            const meets = (r: DOMRect) => r.width > 0 && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
            // A solid bar from edge to edge, behind the badge and all around it, hides the page there on purpose.
            const solid = (e: Element | null) => {
              if (!e?.checkVisibility()) return false;
              const r = e.getBoundingClientRect();
              const color = getComputedStyle(e).backgroundColor;
              return r.left <= 0 && r.right >= document.documentElement.clientWidth && r.top <= b.top && r.bottom >= b.bottom && r.bottom >= innerHeight && !/rgba|transparent|\/ /.test(color);
            };
            const bar = [".booking-bar", ".consent"].some((s) => solid(document.querySelector(s)));
            const found = new Set<string>();
            const check = (root: ParentNode) => {
              for (const e of root.querySelectorAll<HTMLElement>("a, button, p, h1, h2, h3, li, dt, dd, time, span")) {
                if (!e.checkVisibility() || e.closest(".calendly-badge-widget, .skip-link, .sr-only")) continue;
                const range = document.createRange();
                range.selectNodeContents(e);
                const own = e.matches("a, button") ? [e.getBoundingClientRect()] : [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim()) ? [...range.getClientRects()] : [];
                if (own.some(meets)) found.add(e.innerText.trim().slice(0, 40));
              }
            };
            for (let y = 0; ; y += Math.round(innerHeight / 4)) {
              scrollTo({ top: y, behavior: "instant" });
              await new Promise((r) => requestAnimationFrame(r));
              const consent = document.querySelector(".consent");
              if (consent) check(consent);
              if (!bar) for (const part of document.querySelectorAll("main, footer")) check(part);
              if (y + innerHeight >= document.documentElement.scrollHeight) break;
            }
            // And the end of the page comes out above the bar.
            scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
            if (bar) for (const e of document.querySelectorAll("footer a, footer button")) if (e.getBoundingClientRect().bottom > b.top) found.add(`end of the page: ${(e as HTMLElement).innerText}`);
            return { bar, found: [...found] };
          });
          // In the question's own bar from tablet up, on ours on a phone.
          expect.soft(covered, path).toEqual({ bar: size.badge === "bar" || (asked && size.width >= 768), found: [] });
        }
      });
  });
}
