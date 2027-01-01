import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/card-dialog.md.
const card = (page: Page, name: string) => page.locator(".work-card", { has: page.getByRole("heading", { name, exact: true, includeHidden: true }) });
const link = (page: Page, name: string) => card(page, name).locator(".card-link");
const dialog = (page: Page) => page.locator("dialog.project");
const title = (page: Page) => dialog(page).getByRole("heading", { level: 2 });
const turned = (page: Page, name: string) => card(page, name).evaluate((c) => c.hasAttribute("data-turned"));
const words = (page: Page, name: string) => card(page, name).locator(".work-text .quiet").first();

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
});

/** Opens a card once the script listens. */
async function open(page: Page, name: string) {
  await expect(page.getByRole("group", { name: "Show projects" })).toBeVisible();
  await expect(async () => {
    await link(page, name).press("Enter");
    await expect(title(page)).toHaveText(name, { timeout: 1000 });
  }).toPass();
}

for (const [size, width, height] of [["phone", 390, 844], ["tablet", 768, 1024], ["desktop", 1440, 900], ["ultrawide", 2560, 1080]] as const)
  test.describe(size, () => {
    test.beforeEach(({ page }) => page.setViewportSize({ width, height }));

    test("every card says at rest that it opens", async ({ page }) => {
      await page.goto("/portfolio/?show=all");
      // "All" starts with eight cards: the rest come with "Show more".
      await page.getByRole("button", { name: /^Show \d+ more projects?$/ }).click();
      const hints = page.locator(".work-hint");
      await expect(hints).toHaveCount(await page.locator(".work-card").count());
      for (const hint of await hints.all()) {
        await expect(hint).toBeVisible();
        await expect(hint).toHaveText("Details");
        await expect(hint.locator("svg")).toBeVisible();
      }
    });

    test("a press on a card opens its project, and nothing runs off the screen", async ({ page }) => {
      await page.goto("/portfolio/?show=all");
      await open(page, "Motion Lab");
      await expect(page.locator("canvas.warp")).toBeVisible();
      const box = (await dialog(page).boundingBox())!;
      // This browser has no scrollbar, yet keeps its room free while a popup is open.
      if (width === 390) expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, await page.evaluate(() => document.body.getBoundingClientRect().width), 844]);
      else {
        expect(box.width).toBeLessThanOrEqual(960);
        expect(box.x).toBeGreaterThan(0);
        expect(box.y).toBeGreaterThan(0);
      }
      expect(await dialog(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
      // The buttons of the pictures show at once, above the row at the bottom: they say that there is more.
      const buttons = (await dialog(page).getByRole("button", { name: "Next picture" }).boundingBox())!;
      expect(buttons.y + buttons.height).toBeLessThanOrEqual((await dialog(page).locator(".walk").boundingBox())!.y);
      const small = await dialog(page).locator("a, button").evaluateAll((all) => all.filter((e) => e.checkVisibility()).map((e) => ({ r: e.getBoundingClientRect(), t: e.textContent })).filter(({ r }) => Math.min(r.width, r.height) < 43.9).map(({ t }) => t));
      expect(small).toEqual([]);
    });
  });

test("a mouse turns the card and the way out turns it back", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone has no mouse");
  await page.goto("/portfolio/?show=all");
  await words(page, "Mumbo Beatz").hover({ force: true });
  await expect.poll(() => turned(page, "Mumbo Beatz")).toBe(true);
  await expect(card(page, "Mumbo Beatz").locator(".work-back")).toContainText("Click for details");
  await page.keyboard.press("Escape");
  expect(await turned(page, "Mumbo Beatz")).toBe(false);
  await page.getByRole("heading", { level: 1 }).hover();
  await words(page, "Mumbo Beatz").hover({ force: true });
  await expect.poll(() => turned(page, "Mumbo Beatz")).toBe(true);
  await page.getByRole("heading", { level: 1 }).hover();
  await expect.poll(() => turned(page, "Mumbo Beatz")).toBe(false);
});

// Safari's engine paints a face that is turned away. So the stylesheet hides it, and does not trust `backface-visibility`.
test("only the side that faces the visitor is there", async ({ page, isMobile }) => {
  await page.goto("/portfolio/?show=all");
  const front = (name: string) => card(page, name).locator(".work-front");
  const back = (name: string) => card(page, name).locator(".work-back");
  await expect(page.locator(".work-back")).toHaveCount(await page.locator(".work-card").count());
  for (const face of await page.locator(".work-back").all()) await expect(face).toBeHidden();
  await expect(front("Mumbo Beatz")).toHaveCSS("opacity", "1");
  if (isMobile) return; // Nothing turns on a phone.
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    await page.emulateMedia({ reducedMotion });
    await words(page, "Mumbo Beatz").hover({ force: true });
    await expect(back("Mumbo Beatz")).toBeVisible();
    await expect(front("Mumbo Beatz")).toHaveCSS("opacity", "0");
    await page.getByRole("heading", { level: 1 }).hover();
    await expect(back("Mumbo Beatz")).toBeHidden();
    await expect(front("Mumbo Beatz")).toHaveCSS("opacity", "1");
  }
});

// With motion the card leans under the mouse, and that is when it once turned by itself. So both, and after the lean.
for (const reducedMotion of ["no-preference", "reduce"] as const)
  for (const way of ["placed there", "from above", "from the side", "from the words"] as const)
    test(`a mouse on a clip keeps the card on its front, and its button works: ${way}, motion ${reducedMotion}`, async ({ page, isMobile }) => {
      test.skip(isMobile, "a phone has no mouse");
      await page.emulateMedia({ reducedMotion });
      await page.goto("/portfolio/");
      for (const name of ["Gatewright", "Beak Mode"]) {
        const button = card(page, name).getByRole("button", { includeHidden: true });
        // At once: the page glides, and then the places measured here are old.
        await card(page, name).evaluate((c) => scrollTo({ top: c.getBoundingClientRect().top + scrollY - 120, behavior: "instant" }));
        await expect(button).toHaveAccessibleName(reducedMotion === "reduce" ? /^Play/ : /^Pause/);
        // The page opens with cards that rise one after another. A place measured before the last one rests is old.
        const rising = () => button.evaluate((b) => document.getAnimations().filter((a) => a.timeline === document.timeline && a.playState === "running" && ((a.effect as KeyframeEffect).target as Element).contains(b)).length);
        await expect.poll(rising).toBe(0);
        const box = (await card(page, name).boundingBox())!;
        const at = (await button.boundingBox())!;
        const [x, y] = [at.x + at.width / 2, at.y + at.height / 2];
        if (way === "from the words") {
          await page.mouse.move(box.x + 60, box.y + box.height - 40);
          await expect.poll(() => turned(page, name)).toBe(true);
        } else if (way === "from above") await page.mouse.move(x, box.y - 20);
        else if (way === "from the side") await page.mouse.move(box.x - 10, y);
        await page.mouse.move(x, y, { steps: way === "placed there" ? 1 : 20 });
        await page.waitForTimeout(700); // The lean and the turn take up to half a second.
        expect(await turned(page, name)).toBe(false);
        // The mouse itself, not button.click(): that would look for a way around whatever lies on top.
        await page.mouse.down();
        await page.mouse.up();
        await expect(button).toHaveAccessibleName(reducedMotion === "reduce" ? /^Pause/ : /^Play/);
        await expect(dialog(page)).toBeHidden();
        await words(page, name).hover({ force: true });
        await expect.poll(() => turned(page, name)).toBe(true);
        await page.mouse.move(5, 5);
        await expect.poll(() => turned(page, name)).toBe(false);
      }
    });

test("a press on a clip, beside its button, opens the project", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone has no mouse");
  await page.goto("/portfolio/");
  await card(page, "Gatewright").locator(".clip").click({ position: { x: 40, y: 40 } });
  await expect(title(page)).toHaveText("Gatewright");
});

test("the keyboard turns the card too, and a finger never does", async ({ page, isMobile }) => {
  await page.goto("/portfolio/?show=all");
  if (isMobile) {
    await words(page, "Mumbo Beatz").scrollIntoViewIfNeeded();
    const at = (await words(page, "Mumbo Beatz").boundingBox())!;
    await page.touchscreen.tap(at.x + 20, at.y + at.height / 2);
    await expect(title(page)).toHaveText("Mumbo Beatz");
    expect(await turned(page, "Mumbo Beatz")).toBe(false);
    return;
  }
  await expect(page.getByRole("group", { name: "Show projects" })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: /^My own work/ }).focus();
    // The clip's button comes first, and the card stays on its front for it.
    await page.keyboard.press("Tab");
    await expect(card(page, "Gatewright").getByRole("button")).toBeFocused({ timeout: 500 });
    expect(await turned(page, "Gatewright")).toBe(false);
    await page.keyboard.press("Tab");
    expect(await turned(page, "Gatewright")).toBe(true);
  }).toPass({ timeout: 10_000 });
  await page.keyboard.press("Tab");
  expect(await turned(page, "Gatewright")).toBe(false);
});

for (const [way, act] of [
  ["Close", (page: Page) => dialog(page).getByRole("button", { name: "Close" }).click()],
  ["Escape", (page: Page) => page.keyboard.press("Escape")],
  ["a press outside", (page: Page) => page.mouse.click(5, 5)],
  ["the Back button", (page: Page) => page.evaluate(() => history.back())],
] as const)
  test(`${way} closes the project, the focus returns to its card, and the page stays`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto("/contact/");
    await page.goto("/portfolio/?show=own");
    await open(page, "Motion Lab");
    const at = await page.evaluate(() => scrollY);
    await act(page);
    await expect(dialog(page)).toBeHidden();
    await expect(link(page, "Motion Lab")).toBeFocused();
    await expect(page).toHaveURL(/\/portfolio\/\?show=own$/);
    // No entry is left over: one press of Back leaves the page.
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => scrollY)).toBe(at);
    await page.goBack();
    await expect(page).toHaveURL(/\/contact\/$/);
  });

test("previous and next go through the cards that show, and closing returns to the card that was pressed without moving the page", async ({ page }) => {
  await page.goto("/portfolio/?show=client");
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "Mumbo Beatz");
  const at = await page.evaluate(() => scrollY);
  await expect(dialog(page).getByRole("status").last()).toHaveText(/2 of 3$/);
  await dialog(page).getByRole("button", { name: /^Next/ }).click();
  await expect(title(page)).toHaveText("Bluon");
  await expect(dialog(page).getByRole("button", { name: /^Next/ })).toHaveAttribute("aria-disabled", "true");
  await dialog(page).getByRole("button", { name: /^Previous/ }).click();
  await dialog(page).getByRole("button", { name: /^Previous/ }).click();
  await expect(title(page)).toHaveText("Juan Ruiz Sourcing");
  await page.keyboard.press("Escape");
  await expect(link(page, "Mumbo Beatz")).toBeFocused();
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => scrollY)).toBe(at);
});

test("the links lead to its page, its site and its code", async ({ page }) => {
  await page.goto("/portfolio/?show=all");
  await open(page, "Mumbo Beatz");
  await expect(dialog(page).getByRole("link", { name: "Open the site" })).toHaveAttribute("href", "https://mumbobeatz.com");
  await expect(dialog(page).getByRole("link", { name: "Code on GitHub" })).toHaveAttribute("href", "https://github.com/XYIANSoftware/mumbo-web");
  await page.keyboard.press("Escape");
  await open(page, "Gatewright");
  await expect(dialog(page)).toContainText("Private build");
  await dialog(page).getByRole("link", { name: "Its own page" }).click();
  await expect(page).toHaveURL(/\/portfolio\/gatewright\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gatewright");
});

test("the pictures: buttons, arrow keys, a count, and nothing fetched before it is near", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(new URL(r.url()).pathname));
  await page.goto("/portfolio/?show=all");
  const extra = () => asked.filter((a) => a.startsWith("/images/projects/"));
  await page.waitForTimeout(500);
  expect(extra()).toEqual([]);
  await open(page, "Gatewright");
  const pictures = dialog(page).getByRole("region", { name: "Pictures of Gatewright" });
  const count = pictures.getByRole("status");
  await expect(count).toHaveText("Picture 1 of 3");
  const before = (await dialog(page).locator(".slides").boundingBox())!.height;
  await expect(pictures.getByRole("button", { name: "Previous picture" })).toHaveAttribute("aria-disabled", "true");
  await pictures.getByRole("button", { name: "Next picture" }).click();
  await expect(count).toHaveText("Picture 2 of 3");
  await pictures.locator(".slides").focus();
  await page.keyboard.press("ArrowRight");
  await expect(count).toHaveText("Picture 3 of 3");
  await expect(title(page)).toHaveText("Gatewright");
  await page.keyboard.press("ArrowLeft");
  await expect(count).toHaveText("Picture 2 of 3");
  expect((await dialog(page).locator(".slides").boundingBox())!.height).toBe(before);
  // A swipe ends as a scroll of the row.
  await pictures.locator(".slides").evaluate((s) => s.scrollTo({ left: 0, behavior: "instant" }));
  await expect(count).toHaveText("Picture 1 of 3");
  await page.keyboard.press("Escape");
  await open(page, "Juan Ruiz Sourcing");
  await expect(dialog(page).getByRole("button", { name: "Next picture" })).toHaveCount(0);
});

test("an arrow keeps pointing its way under the mouse", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/portfolio/");
  await open(page, "Gatewright");
  const next = dialog(page).getByRole("button", { name: "Next picture" });
  await next.hover();
  await page.waitForTimeout(500);
  // The second number of the matrix is the turn: 0 for an arrow that is level.
  expect(await next.locator("svg").evaluate((s) => new DOMMatrix(getComputedStyle(s).transform).b)).toBe(0);
});

test("without JavaScript a card is still a link", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/portfolio/");
  await expect(link(page, "Gatewright")).toHaveAttribute("href", "/portfolio/gatewright/");
  await expect(link(page, "Bluon")).toHaveAttribute("href", "https://bluon.com");
  await expect(page.locator(".work-hint").first()).toBeVisible();
  await context.close();
});

for (const colorScheme of ["dark", "light"] as const)
  test(`no axe violations: the turned card and the open project (${colorScheme})`, async ({ page, cspViolations }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/portfolio/?show=all");
    const violations = async () => (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze()).violations;
    await card(page, "Mumbo Beatz").evaluate((c) => c.setAttribute("data-turned", ""));
    expect(await violations()).toEqual([]);
    await open(page, "Gatewright");
    expect(await violations()).toEqual([]);
    // axe itself fetches Calendly's stylesheet, and the page forbids that.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });

test("with motion the card turns and grows, moving only transform and opacity", async ({ page, isMobile }) => {
  test.skip(isMobile, "the turn needs a mouse");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/portfolio/?show=all");
  await words(page, "Mumbo Beatz").hover({ force: true });
  await expect.poll(() => turned(page, "Mumbo Beatz")).toBe(true);
  await expect.poll(() => card(page, "Mumbo Beatz").locator(".work-turn").evaluate((t) => new DOMMatrix(getComputedStyle(t).transform).m11)).toBeCloseTo(-1, 1);
  const moved = await page.evaluate(async () => {
    const seen = new Set<string>();
    document.querySelector<HTMLElement>(".work-card .card-link")!.click();
    for (let i = 0; i < 10; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      for (const a of document.querySelector("dialog.project")!.getAnimations()) for (const k of (a.effect as KeyframeEffect).getKeyframes()) for (const p of Object.keys(k)) seen.add(p);
    }
    return [...seen].filter((p) => !["offset", "computedOffset", "easing", "composite", "display", "overlay"].includes(p)).sort();
  });
  expect(moved).toContain("transform");
  expect(moved.filter((p) => !["transform", "opacity"].includes(p))).toEqual([]);
});
