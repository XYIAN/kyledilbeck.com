import { expect, test } from "../support/fixtures";
import { serviceDetails } from "../../src/content/service-details";
import { roles, services } from "../../src/content/site";

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.setViewportSize({ width: 390, height: 844 });
});

for (const { id, name, blurb } of services) {
  test(`"${name}" opens its examples from real jobs, on a phone`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const card = page.locator("#services li", { hasText: blurb });
    const popup = page.getByRole("dialog", { name, exact: true });
    // Pressed on its text, not on the title: the whole card opens it.
    await expect(async () => {
      if (isMobile) await card.getByText(blurb).tap({ force: true });
      else await card.getByText(blurb).click({ force: true });
      await expect(popup).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(popup.getByText(serviceDetails[id].say, { exact: true })).toBeVisible();
    for (const { job, text } of serviceDetails[id].examples) {
      await expect(popup.getByText(text)).toBeVisible();
      await expect(popup.getByRole("link", { name: roles.find((r) => r.id === job)!.company }).first()).toHaveAttribute("href", `#job-${job}`);
    }
    for (const project of serviceDetails[id].projects ?? []) await expect(popup.getByRole("link", { name: `Open ${project}` })).toBeVisible();
    if (serviceDetails[id].repo) await expect(popup.getByRole("link", { name: /on GitHub$/ })).toBeVisible();
    expect(await popup.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
    await expect(card.getByRole("button", { name })).toBeFocused();
  });
}

test("a card works with the keyboard, and its job link leads to that job", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const popup = page.getByRole("dialog", { name: "Mobile", exact: true });
  await expect(async () => {
    await page.locator("#services").getByRole("button", { name: "Mobile" }).press("Enter");
    await expect(popup).toBeVisible({ timeout: 1000 });
  }).toPass();
  await popup.getByRole("link", { name: "Ikaun" }).click();
  await expect(popup).toBeHidden();
  await expect(page.locator("#job-ikaun")).toBeInViewport();
});

for (const how of ["the system setting", "the footer button"]) {
  test(`with motion stopped by ${how}, a card opens and nothing moves`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: how === "the system setting" ? "reduce" : "no-preference" });
    await page.addInitScript((off) => off && localStorage.setItem("motion", "off"), how === "the footer button");
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    const popup = page.getByRole("dialog", { name: "Full stack", exact: true });
    await expect(async () => {
      await page.locator("#services").getByRole("button", { name: "Full stack" }).click();
      await expect(popup).toBeVisible({ timeout: 1000 });
    }).toPass();
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  });
}
