import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";
import { topLink } from "../support/menu";

const stop = (page: Page) => page.getByRole("button", { name: "Stop animations" });
const play = (page: Page) => page.getByRole("button", { name: "Play animations" });
const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState !== "idle").length);
const picture = (page: Page) => page.locator("canvas.warp").evaluate((c) => (c as HTMLCanvasElement).toDataURL());
// The buttons work once the page's script runs, so a press may need repeating; the label says if it is still needed.
const openTool = (page: Page) => page.locator("#skills").getByRole("button", { name: "React", exact: true }).click();

test.beforeEach(({ calendlyRequests }) => void calendlyRequests);

test("the button matches the system on a first visit, and follows it until used", async ({ page }) => {
  await page.goto("/");
  await expect(stop(page)).toBeVisible();
  await expect(play(page)).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(play(page)).toBeVisible();
  await page.reload();
  await expect(play(page)).toBeVisible();
  expect(await running(page)).toBe(0);
});

test("stopped by hand, nothing moves on this page, the next one, or the next visit", async ({ page }) => {
  await page.goto("/");
  expect(await running(page)).toBeGreaterThan(5);
  await expect(async () => {
    if (await stop(page).isVisible()) await stop(page).press("Enter");
    await expect(play(page)).toBeFocused({ timeout: 1000 });
  }).toPass();
  // Page opening, career timeline and parallax.
  await expect.poll(() => running(page)).toBe(0);
  const unfinished = await page.$$eval(".reveal, .timeline-dot, .job-number", (all) =>
    all.map((e) => getComputedStyle(e)).filter((s) => s.opacity !== "1" || s.transform !== "none").length,
  );
  expect(unfinished).toBe(0);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  // The stars.
  await openTool(page);
  await expect(page.locator("canvas.warp")).toBeVisible();
  const sky = await picture(page);
  await page.waitForTimeout(400);
  expect(await picture(page)).toBe(sky);
  await page.keyboard.press("Escape");
  await expect(page.locator("canvas.warp")).toBeHidden();
  // From page to page.
  await page.evaluate(() => {
    const w = window as unknown as { moved: string[] };
    w.moved = [];
    const look = () => {
      for (const a of document.getAnimations()) {
        // React holds the page still during a change with animations of no length. Those move nothing.
        if (a.effect?.getTiming().duration !== 0) w.moved.push(a instanceof CSSAnimation ? a.animationName : a.constructor.name);
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await (await topLink(page, "Portfolio")).click();
  await expect(page.getByRole("heading", { level: 1, name: "Featured Work" })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => [...new Set((window as unknown as { moved: string[] }).moved)])).toEqual([]);
  // The next visit. The hidden theme still comes, its drone does not.
  await page.goto("/");
  await expect(play(page)).toBeVisible();
  await expect(async () => {
    for (const key of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) await page.keyboard.press(key);
    await expect(page.getByText("You found the hidden theme.")).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(page.locator(".drone")).toBeHidden();
  expect(await running(page)).toBe(0);
});

test("a visitor whose system asks for less motion can still choose to see it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(async () => {
    if (await play(page).isVisible()) await play(page).click();
    await expect(stop(page)).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.reload();
  await expect(stop(page)).toBeVisible();
  expect(await running(page)).toBeGreaterThan(5);
  await openTool(page);
  const first = await picture(page);
  await expect.poll(() => picture(page)).not.toBe(first);
});

test("stopping from the quick menu also stops the stars behind it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("button", { name: /^Quick menu/ }).click();
  await page.keyboard.type("animations");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await page.waitForTimeout(100);
  const sky = await picture(page);
  await page.waitForTimeout(400);
  expect(await picture(page)).toBe(sky);
});

test("a system setting changed while the page still loads is not missed", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await page.emulateMedia({ reducedMotion: "reduce" });
  release();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
});
