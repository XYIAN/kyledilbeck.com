import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/top-of-page.md.
const at = (page: Page) => page.evaluate(() => scrollY);

async function scrollTo(page: Page, y: number): Promise<void> {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await expect.poll(() => at(page)).toBe(y);
}

/** Pressed at its place on the screen: Playwright's own click() scrolls the page first, also for a link in the top bar. */
async function press(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeVisible();
  const box = (await target.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/** A link in the top bar. On a phone it may be behind the menu button. */
async function follow(page: Page, name: string): Promise<void> {
  const menu = page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) {
    await press(page, menu);
    await page.waitForTimeout(500); // The menu slides in.
  }
  await press(page, page.getByRole("navigation", { name: "Main" }).getByRole("link", { name }));
}
const toPortfolio = (page: Page) => follow(page, "Portfolio");

/** At the top, and still there after anything that moves had its time. */
async function expectTop(page: Page, heading: string): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  await page.waitForTimeout(1000);
  expect(await at(page)).toBe(0);
}

test.beforeEach(({ calendlyRequests }) => void calendlyRequests);

for (const [size, width, height] of [["phone", 390, 844], ["tablet", 768, 1024], ["desktop", 1440, 900], ["ultrawide", 2560, 1080]] as const)
  for (const reducedMotion of ["no-preference", "reduce"] as const)
    test.describe(`${size}, motion ${reducedMotion === "reduce" ? "off" : "on"}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion });
      });

      for (const y of [0, 30, 1200])
        test(`Portfolio opens at the top from Home, scrolled ${y}`, async ({ page }) => {
          await page.goto("/");
          await scrollTo(page, y);
          await toPortfolio(page);
          await expectTop(page, "Featured Work");
        });

      test("Portfolio opens at the top from a project's page, and that page from a card", async ({ page }) => {
        await page.goto("/portfolio/");
        await scrollTo(page, 200);
        await page.locator('a[href="/portfolio/motion-lab/"]').first().evaluate((a: HTMLElement) => a.click());
        await page.locator("dialog.project").getByRole("link", { name: "Its own page" }).click();
        await expectTop(page, "Motion Lab");
        await scrollTo(page, 100);
        await toPortfolio(page);
        await expectTop(page, "Featured Work");
      });

      for (const y of [30, 300])
        test(`on Portfolio its own link goes to the top, scrolled ${y}`, async ({ page }) => {
          await page.goto("/portfolio/");
          await scrollTo(page, y);
          await toPortfolio(page);
          await expectTop(page, "Featured Work");
        });
    });

test("Back returns to where the visitor was, and Forward too", async ({ page }) => {
  await page.goto("/");
  await scrollTo(page, 1200);
  await toPortfolio(page);
  await expectTop(page, "Featured Work");
  await scrollTo(page, 300);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => at(page)).toBe(1200);
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Featured Work");
  await expect.poll(() => at(page)).toBe(300);
});

test("a link to a part of another page still goes to that part", async ({ page }) => {
  await page.goto("/portfolio/");
  await scrollTo(page, 300);
  await follow(page, "Skills");
  await expect(page).toHaveURL(/\/#skills$/);
  await expect(page.locator("#skills")).toBeInViewport();
  await page.waitForTimeout(1000);
  expect(await at(page)).toBeGreaterThan(300);
});
