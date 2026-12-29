import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const tool = (page: Page, name: string) => page.locator("#skills").getByRole("button", { name, exact: true });
const popup = (page: Page) => page.getByRole("dialog");

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("a tool opens a popup with its example and jobs, and a job link goes to that job", async ({ page }) => {
  await tool(page, "Java").click();
  await expect(page.getByRole("dialog", { name: "Java" })).toBeVisible();
  await expect(popup(page)).toContainText("The services behind more than 120 screens for dealers worldwide.");
  await expect(popup(page).locator(".popup-jobs").getByRole("listitem")).toHaveCount(3);
  await popup(page).getByRole("link", { name: "Yamaha Motor Sr. Software Developer · Apr 2023 to Sep 2024" }).click();
  await expect(popup(page)).toHaveCount(0);
  await expect(page).toHaveURL(/#job-yamaha$/);
  await expect(page.locator("#job-yamaha")).toBeInViewport();
  await expect(page.locator("#job-yamaha")).toBeFocused();
});

test("REST APIs lists all eight jobs", async ({ page }) => {
  await tool(page, "REST APIs").click();
  await expect(popup(page).locator(".popup-jobs").getByRole("listitem")).toHaveCount(8);
});

test("every tool opens its own popup", async ({ page }) => {
  test.slow(); // 46 popups.
  const buttons = page.locator("#skills .chip-btn");
  await expect(buttons).toHaveCount(46);
  for (const name of await buttons.allInnerTexts()) {
    await tool(page, name).click();
    await expect(popup(page).getByRole("heading", { level: 2 })).toHaveText(name);
    expect(await popup(page).locator("a, pre").count(), name).toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
  }
});

test("keyboard: focus goes in, stays in, and returns to the tool", async ({ page }) => {
  await tool(page, "React").focus();
  await page.keyboard.press("Enter");
  const close = popup(page).getByRole("button", { name: "Close" });
  await expect(close).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    // Between rounds the focus may be on the browser's own controls (body), never on the page behind.
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog"))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(popup(page)).toHaveCount(0);
  await expect(tool(page, "React")).toBeFocused();
});

test("the Close button and a click outside close it, a click inside does not, and the page does not move", async ({ page }) => {
  await tool(page, "React").scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await tool(page, "React").click();
  await popup(page).getByRole("heading", { level: 2 }).click();
  await expect(popup(page)).toBeVisible();
  await popup(page).getByRole("button", { name: "Close" }).click();
  await expect(popup(page)).toHaveCount(0);
  await expect(tool(page, "React")).toBeFocused();
  await tool(page, "React").click();
  await page.mouse.click(10, 10);
  await expect(popup(page)).toHaveCount(0);
  await expect(tool(page, "React")).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("a code sample shows as written, and a long line scrolls inside its box", async ({ page }) => {
  await tool(page, "AWS").click();
  await popup(page).getByRole("button", { name: /^Show code: Share a private file/ }).click();
  const sample = popup(page).getByRole("region", { name: /^Code: Share a private file/ });
  await expect(sample).toContainText("getSignedUrl(s3, get, { expiresIn: 300 })");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await sample.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeGreaterThan(0);
  expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
  await sample.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => sample.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
});

test("a tool used on this site and the portfolio sites says so, with links", async ({ page }) => {
  await tool(page, "TypeScript").click();
  const sites = popup(page).locator(".popup-sites");
  await expect(sites.getByRole("listitem")).toHaveCount(3);
  await expect(sites).toContainText("This site");
  await expect(sites.getByRole("link", { name: "Open Mumbo Beatz" })).toHaveAttribute("href", "https://mumbobeatz.com");
  await expect(sites.getByRole("link", { name: "Code on GitHub for this site" })).toHaveAttribute("href", "https://github.com/XYIAN/kyledilbeck.com");
  await expect(sites.getByRole("link", { name: "Code on GitHub for Juan Ruiz Sourcing" })).toHaveAttribute("href", "https://github.com/XYIANSoftware/ruiz-sourcing");
  await page.keyboard.press("Escape");
  // A tool with jobs only has no empty heading.
  await tool(page, "Java").click();
  await expect(popup(page)).not.toContainText("Sites built with it");
});

for (const [name, repo] of [["Express", "express-books-api"], ["AWS", "aws-private-file-links"], ["Terraform", "terraform-guardrails"]]) {
  test(`${name} links to its public example project`, async ({ page }) => {
    await tool(page, name).click();
    await expect(popup(page).getByRole("heading", { name: "Example project" })).toBeVisible();
    await expect(popup(page).getByRole("link", { name: `${repo} on GitHub` })).toHaveAttribute("href", `https://github.com/XYIAN/${repo}`);
  });
}

test("a sample that was only checked for syntax says so, and one that was run does not", async ({ page }) => {
  for (const [name, notRun] of [["Azure", 1], ["PHP", 0]] as const) {
    await tool(page, name).click();
    await popup(page).getByRole("button", { name: /^Show code/ }).first().click();
    await expect(popup(page).getByText("Written for this page")).toBeVisible();
    await expect(popup(page).getByText("For illustration")).toHaveCount(notRun);
    await page.keyboard.press("Escape");
  }
});

test("each job has a bar on the line of years, in step with its dates", async ({ page }) => {
  await tool(page, "React").click();
  const bars = await popup(page).locator(".job-bar").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ left: r.left, right: r.right })));
  expect(bars).toHaveLength(8);
  const track = (await popup(page).locator(".job-line").first().boundingBox())!;
  // Newest first: CPT Group reaches "now", D&D starts at the left end in January 2016.
  expect(bars[0].right).toBeCloseTo(track.x + track.width, 0);
  expect(bars[7].left).toBeCloseTo(track.x, 0);
  expect(bars[7].right).toBeLessThan(bars[2].left);
  await expect(popup(page).locator(".job-years")).toHaveText("2016Now");
});

test("the popup only moves transform and opacity, once, and not at all with reduced motion", async ({ page }) => {
  // The page itself clicks and looks two frames later: from outside, a busy machine can miss the short transition.
  const openAndLook = () =>
    tool(page, "React").evaluate(async (button) => {
      (button as HTMLElement).focus();
      (button as HTMLElement).click();
      for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
      return document.getAnimations().flatMap((a) => {
        const effect = a.effect as KeyframeEffect;
        if (!effect.target?.closest("dialog")) return [];
        return [{ props: effect.getKeyframes().flatMap((k) => Object.keys(k)), loops: effect.getTiming().iterations === Infinity }];
      });
    });
  expect(await openAndLook()).toEqual([]);
  await page.keyboard.press("Escape");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  const found = await openAndLook();
  // The eight bars and the popup itself.
  expect(found.length).toBeGreaterThan(8);
  const allowed = new Set(["transform", "opacity", "display", "overlay", "offset", "easing", "composite", "computedOffset"]);
  expect(found.flatMap((f) => f.props).filter((p) => !allowed.has(p))).toEqual([]);
  expect(found.some((f) => f.loops)).toBe(false);
  // It arrives, and it leaves.
  await expect(popup(page)).toHaveCSS("transform", "none");
  await expect(popup(page)).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(tool(page, "React")).toBeFocused();
});

for (const [width, height] of [[390, 844], [768, 1024], [1280, 800]] as const) {
  test(`fits at ${width} px: ${width < 768 ? "a sheet at the bottom" : "a centred box"}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    if (width < 768) {
      const heights = await page.locator("#skills .chip").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    }
    // React has the most jobs, so the longest popup.
    await tool(page, "React").click();
    const box = (await popup(page).boundingBox())!;
    // Where scrollbars take space (Linux, Windows) it stays reserved while the popup is open, so the page
    // does not jump. The body's width is what is left; the browser's own numbers differ per system.
    const space = await page.evaluate(() => document.body.getBoundingClientRect().width);
    expect(space).toBeGreaterThan(width - 20);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
    if (width < 768) {
      expect(box.width).toBeCloseTo(space);
      expect(Math.round(box.y + box.height)).toBe(height);
      expect(box.height).toBeLessThanOrEqual(height * 0.85 + 1);
    } else {
      expect(box.width).toBeCloseTo(576);
      expect(Math.abs(box.x + box.width / 2 - space / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThanOrEqual(1);
    }
    expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
    await popup(page).getByRole("link").last().scrollIntoViewIfNeeded();
    await expect(popup(page).getByRole("link").last()).toBeInViewport();
  });
}

for (const scheme of ["dark", "light"] as const) {
  test(`an open popup has no axe violations (${scheme})`, async ({ page, cspViolations }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForLoadState("networkidle");
    await tool(page, "React").click();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });
}
