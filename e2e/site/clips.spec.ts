import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Design: docs/clip-cards.md.
const card = (page: Page) => page.locator(".work-card", { has: page.locator(".clip-still") }).first();
const video = (page: Page) => card(page).locator("video");
const button = (page: Page, name: "Play" | "Pause") => card(page).getByRole("button", { name: new RegExp(`^${name} the clip of `) });
const runs = (page: Page) => video(page).evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0);

/** The clip files the page asks for. */
function asked(page: Page): string[] {
  const files: string[] = [];
  page.on("request", (r) => {
    if (/\/clips\/.*\.(mp4|webm)$/.test(r.url())) files.push(r.url());
  });
  return files;
}

test("a clip plays by itself, silent and in a loop, and can be paused and played again", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  await expect.poll(() => runs(page)).toBe(true);
  expect(await video(page).evaluate((v: HTMLVideoElement) => [v.muted, v.loop, v.hasAttribute("playsinline")])).toEqual([true, true, true]);
  await button(page, "Pause").focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => runs(page)).toBe(false);
  await expect(button(page, "Play")).toBeFocused();
  // Paused by hand, it stays paused when the card comes back.
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await card(page).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(await runs(page)).toBe(false);
  await button(page, "Play").click();
  await expect.poll(() => runs(page)).toBe(true);
  expect(cspViolations).toEqual([]);
});

test("nothing is fetched for a card far from the screen, and a clip off the screen pauses", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  const files = asked(page);
  await page.setViewportSize({ width: 390, height: 300 });
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => (document.querySelector<HTMLElement>(".page-intro")!.style.paddingTop = "2000px")));
  await page.goto("/portfolio/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1000);
  expect(files).toEqual([]);
  await card(page).locator(".work-picture").scrollIntoViewIfNeeded();
  await expect.poll(() => runs(page)).toBe(true);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => runs(page)).toBe(false);
});

for (const why of ["the system asks for less motion", "the visitor saves data"] as const) {
  test(`the still stays when ${why}, until Play is pressed`, async ({ page, calendlyRequests }) => {
    void calendlyRequests;
    const files = asked(page);
    if (why === "the visitor saves data") await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
    else await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/portfolio/");
    await card(page).scrollIntoViewIfNeeded();
    await expect(button(page, "Play")).toBeVisible();
    await page.waitForTimeout(1000);
    expect(files).toEqual([]);
    await expect(card(page).locator(".clip-still")).toBeVisible();
    await button(page, "Play").click();
    await expect.poll(() => runs(page)).toBe(true);
  });
}

test("the button in the footer stops a running clip and shows the still, and starts it again", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  await expect.poll(() => runs(page)).toBe(true);
  const press = (name: string) => page.getByRole("contentinfo").getByRole("button", { name }).evaluate((b: HTMLElement) => b.click());
  await press("Stop animations");
  await expect.poll(() => runs(page)).toBe(false);
  await expect(video(page)).toHaveCSS("opacity", "0");
  await press("Play animations");
  await expect.poll(() => runs(page)).toBe(true);
  await expect(video(page)).toHaveCSS("opacity", "1");
});

test("the page comes first: no clip is asked for before it has loaded", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  const files = asked(page);
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/clips\/.*\.webp$/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/portfolio/", { waitUntil: "commit" });
  await expect(card(page).getByRole("button")).toBeVisible(); // The script runs, the page still loads.
  await page.waitForTimeout(500);
  expect(files).toEqual([]);
  release();
  await card(page).scrollIntoViewIfNeeded();
  await expect.poll(() => runs(page)).toBe(true);
});

test("without the files the still stays", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.route(/\/clips\/.*\.(mp4|webm)$/, (route) => route.abort());
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await expect(card(page).locator(".clip-still")).toBeVisible();
  await expect(video(page)).toHaveCSS("opacity", "0");
  await expect(button(page, "Play")).toBeVisible();
  // Back on the network, Play works.
  await page.unroute(/\/clips\/.*\.(mp4|webm)$/);
  await button(page, "Play").click();
  await expect.poll(() => runs(page)).toBe(true);
});

test("Stop animations also stops a clip that was started by hand", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  await button(page, "Pause").click();
  await button(page, "Play").click();
  await expect.poll(() => runs(page)).toBe(true);
  await page.getByRole("contentinfo").getByRole("button", { name: "Stop animations" }).evaluate((b: HTMLElement) => b.click());
  await expect.poll(() => runs(page)).toBe(false);
  await expect(video(page)).toHaveCSS("opacity", "0");
});

test("a second press while the clip still loads takes the first one back", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/clips\/.*\.(mp4|webm)$/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  await button(page, "Play").click();
  await button(page, "Pause").click();
  release();
  await page.waitForTimeout(1000);
  expect(await runs(page)).toBe(false);
  await expect(video(page)).toHaveCSS("opacity", "0");
  await expect(button(page, "Play")).toBeVisible();
});

test("motion stopped in another tab, or while the page was kept for the Back button, stops the clips here", async ({ page, context, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  await expect.poll(() => runs(page)).toBe(true);
  const other = await context.newPage();
  await other.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await other.goto("/contact/");
  const press = (name: string) => other.getByRole("contentinfo").getByRole("button", { name }).click();
  await press("Stop animations");
  await expect.poll(() => runs(page)).toBe(false);
  await press("Play animations");
  await expect.poll(() => runs(page)).toBe(true);
  // The test browser keeps no page it left, so this is what a kept one would notice.
  await page.evaluate(() => {
    localStorage.setItem("motion", "off");
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect.poll(() => runs(page)).toBe(false);
});

test("a long name stays inside its card with large text on a small phone, and the focus ring is on the button's own color", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/portfolio/");
  await button(page, "Play").focus();
  expect(await button(page, "Play").evaluate((b) => parseFloat(getComputedStyle(b).outlineOffset))).toBeLessThan(0);
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  const cut = await page.locator(".work-card h2").evaluateAll((all) =>
    all.flatMap((title) => {
      const words = document.createRange();
      words.selectNodeContents(title);
      return words.getBoundingClientRect().right > title.closest(".work-card")!.getBoundingClientRect().right ? [title.textContent] : [];
    }),
  );
  expect(cut).toEqual([]);
});

test("the button is an icon with a name, and its word shows on hover and on keyboard focus", async ({ page, browserName, calendlyRequests, isMobile }) => {
  void calendlyRequests;
  // As it comes, Safari on a Mac goes to buttons with Option+Tab only.
  const option = browserName === "webkit" ? "Alt+" : "";
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio/");
  await card(page).scrollIntoViewIfNeeded();
  const play = button(page, "Play");
  const word = card(page).locator(".clip-word");
  await expect(play).toHaveAccessibleName("Play the clip of Gatewright");
  await expect(play.locator("svg")).toBeVisible();
  await expect(word).toBeHidden();
  const size = (await play.boundingBox())!;
  expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);

  if (!isMobile) {
    await play.hover();
    await expect(word).toBeVisible();
    await expect(word).toHaveText("Play");
    // The pointer can move onto the word without losing it, and Escape puts it away.
    const box = (await word.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
    await expect(word).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(word).toBeHidden();
    await page.mouse.move(0, 0);
  }

  // Focus set by a script counts as the keyboard's here, as nothing was clicked before.
  await play.focus();
  await expect(word).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(button(page, "Pause")).toHaveAccessibleName("Pause the clip of Gatewright");
  await expect(word).toHaveText("Pause");
  await expect(word).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(word).toBeHidden();
  await page.keyboard.press(`${option}Tab`);
  await page.keyboard.press(`${option}Shift+Tab`);
  await expect(word).toBeVisible();
});

test("the word fits in the picture with large text on a small phone", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/portfolio/");
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await button(page, "Play").focus();
  const word = (await card(page).locator(".clip-word").boundingBox())!;
  const picture = (await card(page).locator(".clip").boundingBox())!;
  expect(word.x).toBeGreaterThanOrEqual(picture.x);
  expect(word.y).toBeGreaterThanOrEqual(picture.y);
  expect(word.y + word.height).toBeLessThanOrEqual(picture.y + picture.height);
});

for (const theme of ["blue-dark", "blue-light", "gold-dark", "gold-light", "terminal"]) {
  test(`the icon stands out from its own solid background in the ${theme} theme`, async ({ page, calendlyRequests }) => {
    void calendlyRequests;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/portfolio/");
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const [ink, back] = await button(page, "Play").evaluate((b) => {
      // Drawn on a canvas, any way of writing a color becomes numbers.
      const rgba = (color: string) => {
        const pen = document.createElement("canvas").getContext("2d")!;
        pen.fillStyle = color;
        pen.fillRect(0, 0, 1, 1);
        return [...pen.getImageData(0, 0, 1, 1).data];
      };
      return [rgba(getComputedStyle(b.querySelector("svg")!).color), rgba(getComputedStyle(b).backgroundColor)];
    });
    expect(back[3]).toBe(255);
    const light = (c: number[]) => {
      const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const [high, low] = [light(ink), light(back)].sort((a, b) => b - a);
    expect((high + 0.05) / (low + 0.05)).toBeGreaterThanOrEqual(3);
  });
}
