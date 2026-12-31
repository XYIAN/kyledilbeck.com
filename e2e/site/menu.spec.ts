import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/menu-button.md.
const opener = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" });
const LINKS = ["Experience", "Skills", "Portfolio", "Contact"];

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const [name, width, height, button] of [["phone", 390, 844, true], ["tablet", 768, 1024, false], ["desktop", 1440, 900, false], ["ultrawide", 2560, 1080, false]] as const)
  test(`the links are in the form meant for a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/contact/");
    await expect(opener(page)).toBeVisible({ visible: button });
    await expect(page.getByRole("banner").getByRole("link", { name: "Portfolio" })).toBeVisible({ visible: !button });
    expect((await page.getByRole("banner").boundingBox())!.height).toBeLessThanOrEqual(69);
  });

test("the button opens the menu, and the X stands where the button was", async ({ page }) => {
  await page.goto("/contact/");
  await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
  await opener(page).click();
  await expect(menu(page)).toBeVisible();
  await expect(menu(page).getByRole("link")).toHaveText(LINKS);
  await expect(page.locator(".menu-btn").first()).toHaveAttribute("aria-expanded", "true");
  // The place of the button now: this browser has no scrollbar, yet keeps its room free while a popup is open.
  const button = (await page.locator(".menu-btn").first().boundingBox())!;
  const x = (await menu(page).getByRole("button", { name: "Close menu" }).boundingBox())!;
  expect(Math.abs(x.x - button.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(x.y - button.y)).toBeLessThanOrEqual(1);
  for (const link of await menu(page).getByRole("link").all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

for (const [way, act] of [
  ["the X", (page: Page) => menu(page).getByRole("button", { name: "Close menu" }).click()],
  ["Escape", (page: Page) => page.keyboard.press("Escape")],
  ["a press outside", (page: Page) => page.mouse.click(195, 800)],
] as const)
  test(`${way} closes the menu and gives the focus back`, async ({ page }) => {
    await page.goto("/contact/");
    await opener(page).click();
    await expect(menu(page)).toBeVisible();
    await act(page);
    await expect(menu(page)).toBeHidden();
    await expect(opener(page)).toBeFocused();
    await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
  });

test("a link closes the menu and goes there, also to a part of the same page", async ({ page }) => {
  await page.goto("/");
  await opener(page).click();
  await menu(page).getByRole("link", { name: "Skills" }).click();
  await expect(menu(page)).toBeHidden();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.locator("#skills")).toBeInViewport();
  await opener(page).click();
  await menu(page).getByRole("link", { name: "Portfolio" }).click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await expect(menu(page)).toBeHidden();
});

test("the keyboard stays inside the open menu, and the page behind it does not scroll", async ({ page }) => {
  await page.goto("/");
  await opener(page).click();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    // Between the last and the first the browser may stop at its own controls, never on the page.
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog[open]"))).toBe(true);
  }
  const at = await page.evaluate(() => scrollY);
  await page.mouse.move(195, 800);
  await page.mouse.wheel(0, 600).catch(() => {}); // Not on a phone: there the lock below is what counts.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe("hidden");
  expect(await page.evaluate(() => scrollY)).toBe(at);
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
});

test("a window that grows to a tablet closes the menu", async ({ page }) => {
  await page.goto("/");
  await opener(page).click();
  await expect(menu(page)).toBeVisible();
  await page.setViewportSize({ width: 900, height: 844 });
  await expect(menu(page)).toBeHidden();
  await page.getByRole("banner").getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
});

test("the lines turn into the X with motion, and are the X at once without", async ({ page }) => {
  await page.goto("/");
  const moves = () => page.evaluate(() => document.getAnimations().filter((a) => ((a.effect as KeyframeEffect).target as Element | null)?.closest(".menu")).length);
  await opener(page).click();
  expect(await moves()).toBe(0);
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await opener(page).click();
  expect(await moves()).toBeGreaterThan(0);
});

test("without JavaScript the links stay in the top bar", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("banner").getByRole("link", { name: "Portfolio" })).toBeVisible();
  await expect(page.locator(".menu-btn").first()).toBeHidden();
  await context.close();
});

for (const colorScheme of ["dark", "light"] as const)
  test(`the open menu has no axe violations (${colorScheme})`, async ({ page, cspViolations }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    await opener(page).click();
    await expect(menu(page)).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
    // axe itself fetches Calendly's stylesheet, and the page forbids that.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
    expect(results.violations).toEqual([]);
  });
