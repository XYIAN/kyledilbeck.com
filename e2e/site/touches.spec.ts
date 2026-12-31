import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";
import { topLink } from "../support/menu";

/** Names of the page animations that ran during a page change. */
async function changePage(page: Page): Promise<string[]> {
  await page.goto("/");
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const seen = ((window as unknown as { seen: Set<string> }).seen = new Set());
    const look = () => {
      for (const a of document.getAnimations()) if (a instanceof CSSAnimation && a.animationName.startsWith("page-")) seen.add(a.animationName);
      requestAnimationFrame(look);
    };
    look();
  });
  await (await topLink(page, "Portfolio")).click();
  await expect(page.getByRole("heading", { level: 1, name: "Selected work" })).toBeVisible();
  await page.waitForTimeout(700);
  return page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen].sort());
}

test("one page leaves and the next arrives, and without motion it just changes", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  expect(await changePage(page)).toEqual(["page-in", "page-out"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await changePage(page)).toEqual([]);
});

test("a card leans towards the mouse and a button gives way", async ({ page, calendlyRequests, isMobile }) => {
  test.skip(isMobile, "a mouse only");
  void calendlyRequests;
  await page.goto("/portfolio/");
  const card = page.locator(".card-lift").first();
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  const transform = () => card.evaluate((c) => getComputedStyle(c).transform);
  await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width - 21, box.y + box.height / 2);
  await expect.poll(transform).toContain("matrix3d");
  const right = Number(await card.evaluate((c) => c.style.getPropertyValue("--lean-x")));
  expect(right).toBeGreaterThan(0.7);
  expect(right).toBeLessThanOrEqual(1);
  await page.mouse.move(2, 2);
  await expect.poll(transform).toBe("none");

  const button = page.getByRole("contentinfo").getByRole("button", { name: /^Switch to/ });
  await button.scrollIntoViewIfNeeded();
  const b = (await button.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await expect.poll(() => button.evaluate((e) => getComputedStyle(e).transform)).toBe("matrix(0.96, 0, 0, 0.96, 0, 0)");
  await page.mouse.up();
});
