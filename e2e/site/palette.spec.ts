import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const palette = (page: Page) => page.getByRole("dialog", { name: "Quick menu" });
const field = (page: Page) => page.getByRole("combobox", { name: "Where to?" });
const chosen = (page: Page) => page.getByRole("option", { selected: true });
// The shortcut works once the page's script runs, which on a busy machine is a moment after loading.
const openMenu = (page: Page, keys = "Control+k") =>
  expect(async () => {
    if (!(await palette(page).isVisible())) await page.keyboard.press(keys);
    await expect(field(page)).toBeFocused({ timeout: 500 });
  }).toPass();
const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).include("dialog[open]").analyze()).violations.map((v) => v.id);

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/");
});

test("Ctrl K opens it, arrows choose, Enter goes there, and Escape gives the focus back", async ({ page }) => {
  await openMenu(page);
  await expect(field(page)).toBeFocused();
  await expect(chosen(page)).toHaveText(/^What I do/);
  await page.keyboard.press("ArrowUp");
  await expect(chosen(page)).toHaveText(/^Stop or play animations/);
  await expect(chosen(page)).toBeInViewport();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await expect(chosen(page)).toHaveText(/^About me/);
  await page.keyboard.type("jobs");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(palette(page)).toBeHidden();
  await expect(page.locator("#experience-title")).toBeInViewport();
  await expect(page.locator("#experience")).toBeFocused();

  await openMenu(page, "Meta+k");
  await page.keyboard.type("portfolio");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await expect(palette(page)).toBeHidden();

  const button = page.getByRole("button", { name: "Quick menu" });
  await button.click();
  await expect(field(page)).toHaveValue("");
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
  await expect(button).toBeFocused();
});

test("it copies the email address, or shows it when copying is blocked, and switches the theme", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permission");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openMenu(page);
  await page.keyboard.type("email");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(palette(page).getByRole("status")).toHaveText("Copied Jobs@kyledilbeck.com");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Jobs@kyledilbeck.com");
  await page.evaluate(() => (navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"))));
  await page.getByRole("option", { name: /Copy my email/ }).click();
  await expect(palette(page).getByRole("status")).toContainText("The address is Jobs@kyledilbeck.com");
  await field(page).fill("gold");
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("gold-dark");
});

test("the secret word opens the terminal, which answers and leaves; both parts pass axe", async ({ page, cspViolations }) => {
  await openMenu(page);
  expect(await axe(page)).toEqual([]);
  await page.keyboard.type("sudo");
  await page.keyboard.press("Enter");
  const run = async (line: string) => {
    await page.getByRole("textbox", { name: "Command" }).fill(line);
    await page.keyboard.press("Enter");
  };
  await expect(page.getByRole("textbox", { name: "Command" })).toBeFocused();
  await run("jobs");
  await expect(page.getByRole("log")).toContainText("CPT Group Inc.");
  await run("theme light");
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("blue-light");
  expect(await axe(page)).toEqual([]);
  await run("drone");
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("terminal");
  await run("clear");
  await expect(page.getByRole("log")).toBeEmpty();
  await run("exit");
  await expect(field(page)).toBeFocused();
  cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
});
