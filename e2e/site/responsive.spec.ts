import type { Locator } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Small phone, common phones, tablet, laptop, desktop.
const widths = [320, 375, 390, 430, 768, 1024, 1280];

const box = async (l: Locator) => (await l.boundingBox())!;

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const width of widths) {
  test.describe(`${width} px`, () => {
    test.beforeEach(({ page }) => page.setViewportSize({ width, height: width < 768 ? 740 : 900 }));

    test("the theme button sits at the right end of the first row of the top bar", async ({ page }) => {
      await page.goto("/");
      const header = page.getByRole("banner");
      const button = await box(header.getByRole("button"));
      const name = await box(header.getByRole("link", { name: "Kyle Dilbeck" }));
      const shell = await box(header.locator(".page-shell"));
      expect(Math.abs(button.y + button.height / 2 - (name.y + name.height / 2))).toBeLessThanOrEqual(1);
      expect(shell.x + shell.width - (button.x + button.width)).toBeCloseTo(24, 0);
      // Two 44px rows on phones, one from 768: padding and the border make up the rest.
      expect((await box(header)).height).toBeLessThanOrEqual(width < 768 ? 105 : 69);
    });

    test("top bar and footer links are tall enough to tap", async ({ page }) => {
      await page.goto("/");
      const links = page.locator("header a, footer a");
      expect(await links.count()).toBeGreaterThan(5);
      for (const link of await links.all()) expect((await box(link)).height, await link.innerText()).toBeGreaterThanOrEqual(44);
    });

    test("a section link stops below the top bar", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("banner").getByRole("link", { name: "Skills" }).click();
      const top = async () => (await box(page.locator("#skills"))).y;
      await expect.poll(top).toBeLessThan(200);
      expect(await top()).toBeGreaterThanOrEqual((await box(page.getByRole("banner"))).height - 1);
    });

    test("the floating Book a Call never covers a footer link at the end of the page", async ({ page }) => {
      await page.goto("/contact/");
      const badge = page.locator(".calendly-badge-content");
      await expect(badge).toBeVisible();
      // The size of Calendly's own badge, which the stand-in does not copy.
      await badge.evaluate((e) => Object.assign((e as HTMLElement).style, { width: "136px", height: "45px", boxSizing: "border-box" }));
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const last = page.getByRole("contentinfo").getByRole("link").last();
      await expect(last).toBeInViewport();
      const b = await box(badge);
      for (const link of await page.getByRole("contentinfo").getByRole("link").all()) {
        const l = await box(link);
        expect(l.y + l.height <= b.y || l.x + l.width <= b.x, await link.innerText()).toBe(true);
      }
    });

    test("the scheduler fits the screen and is never under Calendly's 320 px", async ({ page }) => {
      await page.goto("/booking/");
      const s = await box(page.locator(".scheduler"));
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x + s.width).toBeLessThanOrEqual(width);
      expect(s.width).toBeGreaterThanOrEqual(320);
    });

    test("the popup's close button keeps its round shape", async ({ page }) => {
      await page.goto("/");
      // The longest tool name, so the least room beside it.
      await page.locator("#skills").getByRole("button", { name: "Google Search Console", exact: true }).click();
      const close = await box(page.getByRole("dialog").getByRole("button", { name: "Close" }));
      expect([close.width, close.height]).toEqual([40, 40]);
    });
  });
}
