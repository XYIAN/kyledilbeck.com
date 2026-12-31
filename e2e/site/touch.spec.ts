import { expect, test } from "../support/fixtures";

// Kyle, on his phone, 2026-12-23: labels that looked like buttons did nothing.
test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const path of ["/", "/portfolio/", "/portfolio/gatewright/", "/contact/", "/booking/", "/built/", "/privacy/"]) {
  test(`${path} on a phone: whatever looks like a button is one, all over, and big enough`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    const wrong = await page.evaluate(() => {
      const found: string[] = [];
      for (const look of document.querySelectorAll<HTMLElement>(".chip, .btn, .card-lift")) {
        if (!look.checkVisibility()) continue;
        look.scrollIntoView({ block: "center", behavior: "instant" });
        const box = look.getBoundingClientRect();
        const name = (look.textContent ?? "").trim().slice(0, 40);
        if (box.height < 44) found.push(`${name}: ${box.height} px high`);
        const points = [[0.5, 0.5], [0.1, 0.5], [0.9, 0.5]];
        if (!points.every(([x, y]) => document.elementFromPoint(box.left + box.width * x, box.top + box.height * y)?.closest("a, button, [role=button]"))) found.push(`${name}: nothing to press`);
      }
      return found;
    });
    expect(wrong).toEqual([]);
  });
}

test("a tool on the career line opens its popup under the stars, and gives the focus back", async ({ page, isMobile }) => {
  await page.goto("/");
  const label = page.locator("#job-yamaha").getByRole("button", { name: "PrimeReact" });
  const popup = page.getByRole("dialog", { name: "PrimeReact" });
  await expect(async () => {
    if (isMobile) await label.tap();
    else await label.click();
    await expect(popup).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.locator("canvas.warp")).toBeVisible();
  await expect(popup.getByRole("link", { name: /Yamaha Motor/ })).toBeVisible();
  await popup.getByRole("button", { name: "Close" }).click();
  await expect(popup).toBeHidden();
  await expect(label).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(popup).toBeVisible();
});
