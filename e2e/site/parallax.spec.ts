import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const moved = (page: Page) =>
  page.evaluate(() => {
    const y = (s: string) => new DOMMatrix(getComputedStyle(document.querySelector(s)!).transform).m42;
    return { frame: y(".portrait-frame"), picture: y(".portrait"), wide: document.documentElement.scrollWidth - innerWidth };
  });

test("the layers of the hero drift apart while scrolling, and not with reduced motion", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await page.evaluate(() => scrollTo({ top: 300, behavior: "instant" }));
  await expect.poll(async () => (await moved(page)).frame).toBeGreaterThan(5);
  const on = await moved(page);
  expect(on.picture).toBeLessThan(0);
  expect(on.wide).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await moved(page)).frame).toBe(0);
});
