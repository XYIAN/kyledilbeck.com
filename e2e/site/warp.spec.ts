import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const warp = (page: Page) => page.locator("canvas.warp");
/** A fingerprint of what is drawn. */
const picture = (page: Page) => warp(page).evaluate((c) => (c as HTMLCanvasElement).toDataURL());
const openPopup = (page: Page) => page.locator("#skills").getByRole("button", { name: "React", exact: true }).click();

test("the stars move when a dialog opens, stop by themselves, and leave with it", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await expect(warp(page)).toBeHidden();
  await openPopup(page);
  await expect(warp(page)).toBeVisible();
  const first = await picture(page);
  await expect.poll(() => picture(page)).not.toBe(first);
  await page.waitForTimeout(5000);
  const rest = await picture(page);
  await page.waitForTimeout(300);
  expect(await picture(page)).toBe(rest);
  await page.keyboard.press("Escape");
  await expect(warp(page)).toBeHidden();
});

test("with reduced motion the sky is there and still", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await openPopup(page);
  await expect(warp(page)).toBeVisible();
  const first = await picture(page);
  await page.waitForTimeout(400);
  expect(await picture(page)).toBe(first);
  const lit = await warp(page).evaluate((c) => {
    const { width, height } = c as HTMLCanvasElement;
    const { data } = (c as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, width, height);
    return data.filter((v, i) => i % 4 === 3 && v > 100).length;
  });
  expect(lit).toBeGreaterThan(60);
});

test("it also stands behind Calendly's popup", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await page.getByRole("link", { name: "Book a Call" }).first().click();
  await expect(page.locator(".calendly-overlay")).toBeAttached();
  await expect(warp(page)).toBeVisible();
  const layer = (selector: string) => page.locator(selector).evaluate((e) => Number(getComputedStyle(e).zIndex));
  expect(await layer(".calendly-overlay")).toBeGreaterThan(await layer("canvas.warp"));
  await page.evaluate(() => document.querySelector(".calendly-overlay")?.remove());
  await expect(warp(page)).toBeHidden();
});
