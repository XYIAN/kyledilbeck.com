import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const DARK = "rgb(8, 12, 20)";
const LIGHT = "rgb(255, 255, 255)";
const toLight = (page: Page) => page.getByRole("button", { name: "Switch to light theme", exact: true });
const toDark = (page: Page) => page.getByRole("button", { name: "Switch to dark theme", exact: true });

test("follows the system until a choice is made, also while the page is open", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await background(page)).toBe(LIGHT);
  await expect(toDark(page)).toBeVisible();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => background(page)).toBe(DARK);
  await expect(toLight(page)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
});

test("the button works by keyboard, swaps its icon and name, and passes axe in the chosen theme", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  const moonOrSun = () => page.locator(".site-header .icon-btn:not(.menu-btn) svg:visible").innerHTML();
  const before = await moonOrSun();
  for (let i = 0; i < 12 && !(await toLight(page).evaluate((b) => b === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(toLight(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(toDark(page)).toBeFocused();
  await expect(toLight(page)).toHaveCount(0);
  expect(await background(page)).toBe(LIGHT);
  expect(await moonOrSun()).not.toBe(before);

  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
  cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));

  await page.keyboard.press("Space");
  expect(await background(page)).toBe(DARK);
});

test("a choice against the system is remembered and is there at the first paint", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await toLight(page).click();
  // Record the theme the moment <body> starts to exist, before anything can be painted.
  await page.addInitScript(() => {
    new MutationObserver((_, seen) => {
      if (!document.body) return;
      (window as unknown as { firstTheme?: string }).firstTheme = document.documentElement.dataset.theme ?? "none";
      seen.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/portfolio/");
  expect(await page.evaluate(() => (window as unknown as { firstTheme?: string }).firstTheme)).toBe("blue-light");
  expect(await background(page)).toBe(LIGHT);
});

test("an unknown stored value is ignored", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.addInitScript(() => localStorage.setItem("theme", "no-such-theme"));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await background(page)).toBe(DARK);
  await expect(toLight(page)).toBeVisible();
});

for (const [system, id, page0] of [["dark", "gold-dark", "rgb(11, 10, 9)"], ["light", "gold-light", "rgb(245, 239, 228)"]] as const) {
  test(`the footer button switches to ${id}, which is remembered and passes axe on every page`, async ({ page, calendlyRequests, cspViolations }) => {
    test.slow(); // Visits every page.
    void calendlyRequests;
    await page.emulateMedia({ colorScheme: system, reducedMotion: "reduce" });
    await page.goto("/");
    const button = page.getByRole("contentinfo").getByRole("button", { name: /^Switch to/ });
    await expect(button).toHaveText(/^Switch to gold/);
    await expect(button.getByText("Switch to blue")).toBeHidden();
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Switch to blue", exact: true })).toBeFocused();
    for (const path of ["/", "/portfolio/", "/portfolio/gatewright/", "/contact/", "/booking/", "/built/", "/privacy/", "/meeting-confirmation/", "/no-such-page/"]) {
      await page.goto(path);
      expect(await background(page), path).toBe(page0);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").exclude("[data-booking-inline] iframe").analyze();
      expect(results.violations.map((v) => v.id), path).toEqual([]);
    }
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });
}

test("the sun and moon button stays gold, and blue comes back in the same mode", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const stored = () => page.evaluate(() => localStorage.getItem("theme"));
  await page.getByRole("button", { name: "Switch to gold", exact: true }).click();
  await toLight(page).click();
  expect(await stored()).toBe("gold-light");
  await page.getByRole("button", { name: "Switch to blue", exact: true }).click();
  expect(await stored()).toBe("blue-light");
  expect(await background(page)).toBe(LIGHT);
});
