import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Previous and next inside the popup: docs/tool-popups.md, issue #99.
const popup = (page: Page) => page.getByRole("dialog");
const title = (page: Page) => popup(page).getByRole("heading", { level: 2 });
const next = (page: Page) => popup(page).getByRole("button", { name: /^Next/ });
const previous = (page: Page) => popup(page).getByRole("button", { name: /^Previous/ });
const atJob = (page: Page, job: string, name: string) => page.locator(`#job-${job}`).getByRole("button", { name, exact: true });
const inTools = (page: Page, name: string) => page.locator("#skills").getByRole("button", { name, exact: true });

/** One real finger, from the middle of an element, by so many pixels, through the browser's own scrolling and gestures. */
const drag = async (page: Page, on: Locator, dx: number, dy = 0) => {
  await on.scrollIntoViewIfNeeded();
  const box = (await on.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const browser = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", part: number) =>
    browser.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: x + dx * part, y: y + dy * part }] });
  await send("touchStart", 0);
  for (let i = 1; i <= 8; i++) await send("touchMove", i / 8);
  await send("touchEnd", 1);
  await browser.detach();
};

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("buttons: on from the last tool of a job to the next job, and back, without closing", async ({ page }) => {
  await atJob(page, "yamaha", "GitHub").click();
  await expect(popup(page).getByRole("status")).toHaveText("GitHub, Yamaha Motor · 12 of 12");
  await next(page).click();
  await expect(title(page)).toHaveText("TypeScript");
  await expect(popup(page).getByRole("status")).toHaveText("TypeScript, Bluon · 1 of 26");
  await expect(page.getByRole("dialog", { name: "TypeScript" })).toBeVisible();
  await expect(next(page)).toBeFocused();
  await previous(page).click();
  await expect(title(page)).toHaveText("GitHub");
});

test("the walk is the labels on the page, in their order, and stops at both ends with the focus kept", async ({ page }) => {
  test.slow(); // 126 stops.
  const labels = await page.locator(".job-stack .chip-btn").allInnerTexts();
  await page.locator(".job-stack .chip-btn").first().click();
  await expect(previous(page)).toHaveAttribute("aria-disabled", "true");
  await next(page).focus();
  const seen = [await title(page).innerText()];
  for (let i = 1; i < labels.length; i++) {
    await page.keyboard.press("Enter");
    await expect(title(page)).toHaveText(labels[i]);
    seen.push(await title(page).innerText());
  }
  expect(seen).toEqual(labels);
  await expect(next(page)).toHaveAttribute("aria-disabled", "true");
  await expect(next(page)).toBeFocused();
  const last = await popup(page).getByRole("status").textContent();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await expect(popup(page).getByRole("status")).toHaveText(last!);
});

test("from Tools I use it steps through that section", async ({ page }) => {
  await inTools(page, "TypeScript").click();
  await expect(popup(page).getByRole("status")).toHaveText("TypeScript, Tool 1 of 46");
  await expect(previous(page)).toHaveAttribute("aria-disabled", "true");
  await next(page).click();
  await expect(title(page)).toHaveText(await page.locator("#skills .chip-btn").nth(1).innerText());
});

test("a What I do popup has no such row", async ({ page }) => {
  await page.locator('[data-detail^="service:"]').first().click();
  await expect(popup(page)).toBeVisible();
  await expect(next(page)).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(popup(page).getByRole("heading", { level: 2 })).toBeVisible();
});

test("arrow keys step, but not inside a code sample and not with Alt, and closing gives the focus back", async ({ page }) => {
  const opener = atJob(page, "yamaha", "Node.js");
  await opener.click();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("REST APIs");
  await page.keyboard.press("ArrowLeft");
  await expect(title(page)).toHaveText("Node.js");
  // A click on plain text leaves the focus nowhere; the keys still work.
  await title(page).click();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("REST APIs");
  await popup(page).getByRole("button", { name: /^Show code/ }).first().click();
  await popup(page).locator(".popup-code").focus();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("REST APIs");
  await popup(page).getByRole("button", { name: "Close" }).focus();
  await popup(page).evaluate((d) => d.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", altKey: true, bubbles: true })));
  await expect(title(page)).toHaveText("REST APIs");
  await page.keyboard.press("Escape");
  await expect(popup(page)).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("a step while a link in the content has the focus does not lose it", async ({ page }) => {
  await atJob(page, "yamaha", "Node.js").click();
  await popup(page).getByRole("link", { name: /Yamaha Motor/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("REST APIs");
  await expect(next(page)).toBeFocused();
});

test("a click on the empty space under a short tool does not close it", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await atJob(page, "bluon", "MongoDB").click();
  const row = (await popup(page).locator(".walk").boundingBox())!;
  await page.mouse.click(row.x + 200, row.y - 20);
  await expect(popup(page)).toBeVisible();
});

for (const [width, height] of [[667, 375], [320, 256]] as const) {
  test(`in a low window (${width} by ${height}) the row is small and still in view after a step`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await atJob(page, "yamaha", "REST APIs").click();
    for (const name of ["GitHub", "TypeScript"]) {
      await next(page).focus();
      await page.keyboard.press("Enter");
      await expect(title(page)).toHaveText(name);
      await expect(next(page)).toBeInViewport({ ratio: 1 });
    }
    const [row, box] = [(await popup(page).locator(".walk").boundingBox())!, (await popup(page).boundingBox())!];
    expect(row.height).toBeLessThan(box.height * 0.4);
    expect((await next(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(popup(page).getByRole("status")).toHaveText("TypeScript, Bluon · 1 of 26");
  });
}

test("the row keeps its place while the popup fades out", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await atJob(page, "yamaha", "REST APIs").click();
  await expect(popup(page)).toHaveCSS("opacity", "1");
  const places = await page.evaluate(async () => {
    const dialog = document.querySelector<HTMLDialogElement>("dialog[open]")!;
    const row = dialog.querySelector<HTMLElement>(".walk")!;
    const look = () => [row.offsetTop - dialog.scrollTop, row.offsetWidth];
    const before = look();
    dialog.close();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return { before, after: look(), fading: getComputedStyle(dialog).display !== "none" };
  });
  expect(places.fading).toBe(true);
  expect(places.after).toEqual(places.before);
});

test("holding an arrow key is one step", async ({ page }) => {
  await atJob(page, "yamaha", "REST APIs").click();
  await page.keyboard.down("ArrowRight");
  await page.keyboard.down("ArrowRight");
  await page.keyboard.down("ArrowRight");
  await page.keyboard.up("ArrowRight");
  await expect(title(page)).toHaveText("GitHub");
});

test("focus never leaves the popup after a step", async ({ page }) => {
  await atJob(page, "yamaha", "REST APIs").click();
  await next(page).click();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog"))).toBe(true);
  }
});

test("a step starts at the top of the new tool", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await atJob(page, "cpt", "React").click();
  await popup(page).evaluate((d) => d.scrollTo(0, d.scrollHeight));
  await next(page).click();
  await expect(title(page)).toHaveText("Next.js");
  expect(await popup(page).evaluate((d) => d.scrollTop)).toBe(0);
});

test.describe("on a phone, 375 px", () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });

  test("a swipe steps; scrolling, a slip, and a swipe on a code sample do not", async ({ page }) => {
    await atJob(page, "yamaha", "REST APIs").click();
    await drag(page, title(page), -120, 10);
    await expect(title(page)).toHaveText("GitHub");
    await drag(page, title(page), 120, 10);
    await expect(title(page)).toHaveText("REST APIs");
    await drag(page, title(page), -20);
    await drag(page, title(page), -60, -200);
    await popup(page).getByRole("button", { name: /^Show code/ }).first().click();
    await drag(page, popup(page).locator(".popup-code"), -120);
    await expect(title(page)).toHaveText("REST APIs");
    // Dragging the end of a text selection sideways is not a swipe.
    await popup(page).locator(".plain p").first().evaluate((e) => getSelection()!.selectAllChildren(e));
    await popup(page).locator(".plain p").first().evaluate((el) => {
      const fire = (type: string, x: number) => {
        const touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: 200 });
        el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === "touchend" ? [] : [touch], changedTouches: [touch] }));
      };
      fire("touchstart", 300);
      fire("touchend", 100);
    });
    await expect(title(page)).toHaveText("REST APIs");
    await expect(popup(page)).toBeVisible();
  });

  test("the row is in view at once, big enough, covers nothing in focus, and nothing overflows at any stop", async ({ page }) => {
    test.slow(); // 126 stops.
    await page.locator(".job-stack .chip-btn").first().click();
    for (;;) {
      const name = await title(page).innerText();
      for (const button of [previous(page), next(page)]) {
        await expect(button).toBeInViewport({ ratio: 1 });
        const box = (await button.boundingBox())!;
        expect(box.height, name).toBeGreaterThanOrEqual(44);
        expect(box.width, name).toBeGreaterThanOrEqual(44);
        const cut = await button.evaluate((b) => [b, ...b.querySelectorAll<HTMLElement>(".walk-to > span")].filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
        expect(cut, name).toEqual([]);
      }
      expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth), name).toBe(0);
      if ((await next(page).getAttribute("aria-disabled")) === "true") break;
      const before = await popup(page).getByRole("status").textContent();
      await next(page).click();
      await expect(popup(page).getByRole("status")).not.toHaveText(before!);
    }
    // The last link can be reached and is not under the row.
    const link = popup(page).getByRole("link").last();
    await link.focus();
    const [a, b] = [(await link.boundingBox())!, (await next(page).boundingBox())!];
    expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  });
});

test("the new content slides in once, only transform and opacity, and not with reduced motion", async ({ page }) => {
  await atJob(page, "yamaha", "Node.js").click();
  const stepAndLook = () =>
    next(page).evaluate(async (button) => {
      (button as HTMLElement).click();
      for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
      return document.getAnimations().flatMap((a) => {
        const effect = a.effect as KeyframeEffect;
        if (!effect.target?.closest("dialog")) return [];
        return [{ name: (a as CSSAnimation).animationName, props: effect.getKeyframes().flatMap((k) => Object.keys(k)), loops: effect.getTiming().iterations === Infinity }];
      });
    });
  expect(await stepAndLook()).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  const found = await stepAndLook();
  expect(found.map((f) => f.name)).toContain("step-in");
  const allowed = new Set(["transform", "opacity", "offset", "easing", "composite", "computedOffset"]);
  expect(found.flatMap((f) => f.props).filter((p) => !allowed.has(p))).toEqual([]);
  expect(found.some((f) => f.loops)).toBe(false);
});

for (const [width, height] of [[768, 1024], [1280, 800]] as const) {
  test(`at ${width} px the buttons stay put from tool to tool`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await atJob(page, "yamaha", "REST APIs").click();
    const y = (await next(page).boundingBox())!.y;
    for (let i = 0; i < 3; i++) {
      await next(page).click();
      expect(Math.abs((await next(page).boundingBox())!.y - y)).toBeLessThanOrEqual(1);
    }
  });
}

for (const scheme of ["dark", "light"] as const) {
  test(`no axe violations after a step and at the end (${scheme})`, async ({ page, cspViolations }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForLoadState("networkidle");
    await page.locator(".job-stack .chip-btn").first().click();
    const violations = async () =>
      (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
    expect(await violations()).toEqual([]);
    await next(page).click();
    expect(await violations()).toEqual([]);
    // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });
}
