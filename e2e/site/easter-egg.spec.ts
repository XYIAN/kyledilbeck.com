import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const typeCode = async (page: Page, keys = CODE) => {
  for (const k of keys) await page.keyboard.press(k);
};

test("the code shows the hidden theme once, and a button, a reload or another theme leaves it", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await typeCode(page, CODE.slice(0, 9));
  await page.keyboard.press("x");
  expect(await theme(page)).toBeUndefined();

  await page.keyboard.press("ArrowUp"); // One "up" too many is fine.
  await typeCode(page);
  expect(await theme(page)).toBe("terminal");
  await expect(page.getByRole("status")).toContainText("You found the hidden theme.");
  await expect(page.locator(".drone")).toBeHidden();
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));

  await page.getByRole("button", { name: "Back to normal" }).click();
  expect(await theme(page)).toBeUndefined();
  await expect(page.getByRole("status")).toBeEmpty();

  await typeCode(page);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
  await page.reload();
  expect(await theme(page)).toBeUndefined();
});

test("five quick taps on the portrait send the drone, and the page never gets wider", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const portrait = page.locator(".portrait-frame");
    await portrait.click({ clickCount: 4 });
    expect(await theme(page)).not.toBe("terminal");
    await page.waitForTimeout(900); // Too slow: the count starts again.
    await portrait.click();
    expect(await theme(page)).not.toBe("terminal");
    await portrait.click({ clickCount: 5 }); // The sixth quick tap, where the message may be by now.
    const over = await portrait.evaluate((p) => {
      const box = p.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.outerHTML.slice(0, 120);
    });
    expect(await theme(page), `${width}px, over the portrait: ${over}`).toBe("terminal");
    await expect(page.locator(".drone")).toBeVisible();
    for (let i = 0; i < 4; i++) {
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px`).toBe(0);
      await page.waitForTimeout(250);
    }
  }
});
