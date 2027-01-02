import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/live-projects.md. The app itself is a stand-in: no test leaves this computer.
const APP = "https://xy-color-lab.netlify.app/";
const PAGE = "/portfolio/xy-color-lab/";
const tryIt = (page: Page) => page.getByRole("button", { name: "Try it here" });
const full = (page: Page) => page.getByRole("link", { name: "Open full screen" });
const frame = (page: Page) => page.locator("iframe.live-frame");

let asked: string[];
test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  asked = [];
  await page.route(`${APP}**`, (route) => {
    asked.push(route.request().headers().referer ?? "no referrer");
    return route.fulfill({ contentType: "text/html", body: "<!doctype html><html lang=en><title>App</title><main><h1>The app</h1><button>In the app</button></main>" });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const [size, width, height] of [["phone", 390, 844], ["tablet", 768, 1024], ["desktop", 1440, 900], ["ultrawide", 2560, 1080]] as const)
  test(`${size}: the app loads after a press and not before, and fits`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(PAGE);
    await expect(full(page)).toBeVisible();
    await expect(full(page)).toHaveAttribute("href", APP);
    await expect(full(page)).toHaveAttribute("target", "_blank");
    await expect(page.getByRole("main")).toContainText("xy-color-lab.netlify.app");
    await page.waitForTimeout(500);
    expect(asked).toEqual([]);
    if (size === "phone") return expect(tryIt(page)).toBeHidden(); // A frame would catch the finger that scrolls.
    await tryIt(page).click();
    await expect(page.frameLocator("iframe.live-frame").getByRole("heading", { name: "The app" })).toBeVisible();
    expect(asked).toEqual(["no referrer"]);
    await expect(frame(page)).toHaveAttribute("title", /XY Color Lab/);
    const box = (await frame(page).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(400);
    expect(box.height).toBeLessThanOrEqual(height * 0.85 + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await expect(tryIt(page)).toHaveCount(0);
    await expect(page.locator(".project-clip")).toHaveCount(0);
    await expect(full(page)).toBeVisible();
  });

test("the keyboard opens the app, can go past it, and can go into it", async ({ page, browserName }) => {
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"; // As it comes, Safari goes to links with Option+Tab only.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(PAGE);
  await expect(async () => {
    await tryIt(page).press("Enter", { timeout: 1000 });
    await expect(frame(page)).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByRole("region", { name: /XY Color Lab/ })).toBeFocused();
  await page.keyboard.press(tab);
  const skip = page.getByRole("link", { name: "Skip the app" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await page.keyboard.press(tab);
  await expect(full(page)).toBeFocused();
  await skip.focus();
  await page.keyboard.press(tab);
  await expect(page.frameLocator("iframe.live-frame").getByRole("button", { name: "In the app" })).toBeFocused();
});

test("the app also loads for a visitor who came from the portfolio page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/portfolio/");
  await expect(page.getByRole("group", { name: "Show projects" })).toBeVisible();
  await page.locator(`a[href="${PAGE}"]`).first().press("Enter");
  await page.getByRole("dialog").getByRole("link", { name: "Its own page" }).click();
  await tryIt(page).click();
  await expect(page.frameLocator("iframe.live-frame").getByRole("heading", { name: "The app" })).toBeVisible();
});

test("an address that is not on the list is refused", async ({ page, cspViolations }) => {
  await page.goto(PAGE);
  await page.evaluate(() => document.body.append(Object.assign(document.createElement("iframe"), { src: "https://someone-else.netlify.app/" })));
  await expect.poll(() => cspViolations.some((v) => /frame-src/.test(v) && v.includes("someone-else"))).toBe(true);
  cspViolations.length = 0;
});

test("without JavaScript the link is there, and no button that does nothing", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(full(page)).toBeVisible();
  await expect(tryIt(page)).toBeHidden();
  await context.close();
});

for (const colorScheme of ["dark", "light"] as const)
  test(`no axe violations with the app open (${colorScheme})`, async ({ page, cspViolations }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto(PAGE);
    await tryIt(page).click();
    await expect(frame(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").exclude("iframe.live-frame").analyze();
    expect(violations).toEqual([]);
    // axe itself fetches Calendly's stylesheet, and the page forbids that.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });
