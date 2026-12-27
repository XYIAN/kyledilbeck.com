import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// The popup in plain words, with things to try: docs/tool-popups.md, issue #101.
const popup = (page: Page) => page.getByRole("dialog");
const title = (page: Page) => popup(page).getByRole("heading", { level: 2 });
const eyes = (page: Page) => popup(page).getByRole("button", { name: /^(Show|Hide) code/ });
const code = (page: Page) => popup(page).locator(".popup-code");
const answer = (page: Page) => popup(page).locator(".try-answer");
const ask = (page: Page, name: RegExp) => popup(page).getByRole("radio", { name });

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#skills").getByRole("button", { name: "REST APIs", exact: true }).click();
});

test("it starts in plain words and shows no code", async ({ page }) => {
  await expect(popup(page).locator(".plain")).toContainText("two programs");
  await expect(code(page)).toHaveCount(0);
  expect(await eyes(page).count()).toBeGreaterThanOrEqual(3);
});

test("an eye button shows its code, one at a time, and hides it again", async ({ page }) => {
  const [first, second] = [eyes(page).nth(0), eyes(page).nth(1)];
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveAccessibleName(/^Hide code: /);
  await expect(code(page)).toHaveCount(1);
  const before = await code(page).innerText();
  await second.focus();
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(code(page)).toHaveCount(1);
  expect(await code(page).innerText()).not.toBe(before);
  await expect(second).toBeFocused();
  await page.keyboard.press("Space");
  await expect(code(page)).toHaveCount(0);
});

test("pick a question and see the answer, with no request to anywhere", async ({ page }) => {
  await page.waitForLoadState("networkidle");
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url()));
  await expect(ask(page, /book 42/)).toBeChecked();
  await expect(answer(page)).toContainText("Dune");
  await ask(page, /Add/).check();
  await expect(answer(page)).toContainText("201");
  await expect(answer(page)).toContainText("Kindred");
  await ask(page, /not there/).check();
  await expect(answer(page)).toContainText("404");
  await expect(answer(page)).not.toContainText("Kindred");
  await expect(answer(page)).toHaveAttribute("aria-live", "polite");
  expect(sent).toEqual([]);
});

test("on a phone the whole answer is in view after a pick, above the row", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const name of [/Add/, /not there/, /book 42/]) {
    await popup(page).evaluate((d) => d.scrollTo(0, 0));
    await ask(page, name).check();
    await expect.poll(async () => {
      const [a, row] = [(await answer(page).boundingBox())!, (await popup(page).locator(".walk").boundingBox())!];
      return a.y + a.height <= row.y + 1;
    }).toBe(true);
    await expect(ask(page, name)).toBeInViewport({ ratio: 1 });
  }
});

test("arrow keys move between the questions and not to the next tool", async ({ page }) => {
  await ask(page, /book 42/).focus();
  await page.keyboard.press("ArrowRight");
  await expect(ask(page, /Add/)).toBeChecked();
  await expect(ask(page, /Add/)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(ask(page, /book 42/)).toBeChecked();
  await expect(title(page)).toHaveText("REST APIs");
});

test("every job says one thing done there", async ({ page }) => {
  const jobs = popup(page).locator(".popup-jobs").getByRole("listitem");
  await expect(jobs).toHaveCount(8);
  await expect(jobs.locator(".job-did")).toHaveCount(8);
  await expect(jobs.nth(2)).toContainText("with the Java REST services behind them.");
});

test("a click on a question, then an arrow key, stays in the questions (Safari does not focus a radio on click)", async ({ page }) => {
  // A click from script does not focus either, so this is Safari's behaviour in any browser.
  await ask(page, /Add/).evaluate((e) => (e as HTMLElement).click());
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("REST APIs");
  await expect(ask(page, /not there/)).toBeChecked();
});

test("closing and opening the same tool starts fresh", async ({ page }) => {
  await ask(page, /not there/).check();
  await eyes(page).first().click();
  await page.keyboard.press("Escape");
  await page.locator("#skills").getByRole("button", { name: "REST APIs", exact: true }).click();
  await expect(ask(page, /book 42/)).toBeChecked();
  await expect(code(page)).toHaveCount(0);
});

for (const [width, height] of [[375, 667], [1280, 720], [667, 375], [320, 256]] as const) {
  test(`what was pressed stays in view at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const inView = (l: Locator) =>
      expect.poll(async () => {
        const [a, box, row] = [(await l.boundingBox())!, (await popup(page).boundingBox())!, (await popup(page).locator(".walk").boundingBox())!];
        return a.y >= box.y - 1 && a.y + a.height <= row.y + 1;
      }).toBe(true);
    for (let i = 0; i < 4; i++) {
      await eyes(page).nth(i).focus();
      await page.keyboard.press("Enter");
      await inView(eyes(page).nth(i));
    }
    await ask(page, /book 42/).focus();
    for (const name of [/Add/, /not there/]) {
      await page.keyboard.press("ArrowRight");
      await expect(ask(page, name)).toBeFocused();
      await inView(ask(page, name));
    }
  });
}

test("with text at 200% nothing is cut off on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await eyes(page).first().click();
  expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
});

test("a job link is named by the job, not by everything done there", async ({ page }) => {
  await expect(popup(page).getByRole("link", { name: "Yamaha Motor Sr. Software Developer · Apr 2023 to Sep 2024", exact: true })).toBeVisible();
});

test("coming back to the tool starts fresh", async ({ page }) => {
  await ask(page, /not there/).check();
  await eyes(page).first().click();
  await popup(page).getByRole("button", { name: /^Next/ }).click();
  await popup(page).getByRole("button", { name: /^Previous/ }).click();
  await expect(title(page)).toHaveText("REST APIs");
  await expect(ask(page, /book 42/)).toBeChecked();
  await expect(code(page)).toHaveCount(0);
});

test("the answer slides in once, only transform and opacity, and not with motion off", async ({ page }) => {
  const pick = (name: RegExp) =>
    ask(page, name).evaluate(async (radio) => {
      (radio as HTMLElement).click();
      for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
      return document.getAnimations().flatMap((a) => {
        const effect = a.effect as KeyframeEffect;
        if (!effect.target?.closest(".try-answer")) return [];
        return [{ props: effect.getKeyframes().flatMap((k) => Object.keys(k)), loops: effect.getTiming().iterations === Infinity }];
      });
    });
  expect(await pick(/Add/)).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  const found = await pick(/not there/);
  expect(found.length).toBeGreaterThan(0);
  const allowed = new Set(["transform", "opacity", "offset", "easing", "composite", "computedOffset"]);
  expect(found.flatMap((f) => f.props).filter((p) => !allowed.has(p))).toEqual([]);
  expect(found.some((f) => f.loops)).toBe(false);
});

for (const width of [320, 375, 768, 1280]) {
  test(`fits at ${width} px, with room for a finger, also with code open`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const eye of await eyes(page).all()) {
      expect((await eye.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await eye.click();
      expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
    }
    for (const label of await popup(page).locator(".try-ask").all()) expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
}

for (const scheme of ["dark", "light"] as const) {
  test(`no axe violations with code open and an answer picked (${scheme})`, async ({ page, cspViolations }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForLoadState("networkidle");
    await ask(page, /not there/).check();
    await eyes(page).first().click();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });
}
