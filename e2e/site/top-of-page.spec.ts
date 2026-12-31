import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/top-of-page.md.
const at = (page: Page) => page.evaluate(() => scrollY);

async function scrollTo(page: Page, y: number): Promise<void> {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await expect.poll(() => at(page)).toBe(y);
}

/** The link in the top bar, wherever the page is scrolled to. On a phone it may be behind the menu button. */
async function toPortfolio(page: Page): Promise<void> {
  const menu = page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Portfolio" }).click();
}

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

      // From 30 it ended far down the page, from 1200 it did not.
      for (const y of [30, 1200])
        test(`Portfolio opens at the top from Home, scrolled ${y}`, async ({ page }) => {
          await page.goto("/");
          await scrollTo(page, y);
          await toPortfolio(page);
          await expectTop(page, "Selected work");
        });

      test("Portfolio opens at the top from a project's page, and that page from a card", async ({ page }) => {
        await page.goto("/portfolio/");
        await scrollTo(page, 200);
        await page.locator('a[href="/portfolio/motion-lab/"]').first().evaluate((a: HTMLElement) => a.click());
        await page.locator("dialog.project").getByRole("link", { name: "Its own page" }).click();
        await expectTop(page, "Motion Lab");
        await scrollTo(page, 100);
        await toPortfolio(page);
        await expectTop(page, "Selected work");
      });

      for (const y of [30, 300])
        test(`on Portfolio its own link goes to the top, scrolled ${y}`, async ({ page }) => {
          await page.goto("/portfolio/");
          await scrollTo(page, y);
          await toPortfolio(page);
          await expectTop(page, "Selected work");
        });
    });

test("Back returns to where the visitor was, and Forward too", async ({ page }) => {
  await page.goto("/");
  await scrollTo(page, 600);
  await toPortfolio(page);
  await expectTop(page, "Selected work");
  await scrollTo(page, 300);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => at(page)).toBe(600);
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Selected work");
  await expect.poll(() => at(page)).toBe(300);
});

test("a link to a part of another page still goes to that part", async ({ page }) => {
  await page.goto("/portfolio/");
  await scrollTo(page, 300);
  const menu = page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Skills" }).click();
  await expect(page).toHaveURL(/\/#skills$/);
  await expect(page.locator("#skills")).toBeInViewport();
  await page.waitForTimeout(1000);
  expect(await at(page)).toBeGreaterThan(300);
});
