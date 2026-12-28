import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";
import { skills } from "../../src/content/site";
import { tools } from "../../src/content/tools";

// Every tool in the new form, and the things to try: docs/tool-popups.md, issue #101.
const popup = (page: Page) => page.getByRole("dialog");
const title = (page: Page) => popup(page).getByRole("heading", { level: 2 });
const answer = (page: Page) => popup(page).locator(".try-answer");
const open = (page: Page, name: string) => page.locator("#skills").getByRole("button", { name, exact: true }).click();
const names = skills.flatMap((s) => [...s.items]).filter((n) => tools[n]?.plain);

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("every tool in the new form starts without code, and all its examples open and fit on a small phone", async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 320, height: 640 });
  expect(names.length).toBeGreaterThan(16);
  for (const name of names) {
    await open(page, name);
    await expect(title(page)).toHaveText(name);
    await expect(popup(page).locator(".plain p")).toHaveCount(2);
    await expect(popup(page).locator(".popup-code")).toHaveCount(0);
    const eyes = popup(page).getByRole("button", { name: /^(Show|Hide) code/ });
    await expect(eyes).toHaveCount(tools[name]!.examples!.length);
    for (const eye of await eyes.all()) {
      await eye.click();
      await expect(popup(page).locator(".popup-code")).not.toBeEmpty();
      expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth), name).toBe(0);
    }
    await page.keyboard.press("Escape");
  }
});

test("SQL: a question shows its rows and the line behind it", async ({ page }) => {
  await open(page, "SQL");
  const rows = answer(page).getByRole("row");
  await expect(rows).toHaveCount(7); // Six books and the heading.
  await popup(page).getByRole("radio", { name: /2000 or later/ }).check();
  await expect(rows).toHaveCount(4);
  await expect(answer(page)).toContainText("WHERE year >= 2000");
  await expect(answer(page)).not.toContainText("Dune");
  await popup(page).getByRole("radio", { name: /each author/ }).check();
  await expect(rows.nth(1)).toHaveText(/Andy Weir\s*2/);
  await page.keyboard.press("ArrowLeft");
  await expect(rows).toHaveCount(4);
  await expect(title(page)).toHaveText("SQL");
});

test("SQL: a year stays in one piece on a small phone, and only a short line is read out", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, "SQL");
  const lines = await answer(page).locator("td:last-child, th:last-child").evaluateAll((cells) =>
    cells.map((c) => {
      const range = document.createRange();
      range.selectNodeContents(c);
      return range.getClientRects().length;
    }),
  );
  expect(new Set(lines)).toEqual(new Set([1]));
  expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
  await popup(page).getByRole("radio", { name: /2000 or later/ }).check();
  await expect(answer(page).locator("[aria-live]")).toHaveText("3 books found.");
  await expect(answer(page).locator("[aria-live] table")).toHaveCount(0);
});

for (const name of ["SQL", "REST APIs"]) {
  test(`${name}: a click on the question that is already picked, then an arrow key, stays in the tool`, async ({ page }) => {
    await open(page, name);
    // A click from script does not move the focus, as in Safari.
    await popup(page).getByRole("radio").first().evaluate((e) => (e as HTMLElement).click());
    await page.keyboard.press("ArrowRight");
    await expect(title(page)).toHaveText(name);
    await expect(popup(page).getByRole("radio").nth(1)).toBeChecked();
  });
}

test("CSS: each line shown gives exactly the look of its switch", async ({ page }) => {
  await open(page, "CSS / SCSS");
  const card = popup(page).locator(".css-card");
  const all = (css: string) =>
    card.evaluate((e, css) => {
      const copy = e.cloneNode(true) as HTMLElement;
      copy.className = css ? "css-card" : e.className;
      copy.style.cssText = css;
      e.after(copy);
      const style = getComputedStyle(copy);
      const found = Object.fromEntries([...style].map((p) => [p, style.getPropertyValue(p)]));
      copy.remove();
      return found;
    }, css);
  for (const box of await popup(page).getByRole("checkbox").all()) {
    await box.check();
    expect(await all(await answer(page).locator("code").innerText())).toEqual(await all(""));
    await box.uncheck();
  }
});

test("CSS: each switch changes the card, says which line does it, and can be undone", async ({ page }) => {
  await open(page, "CSS / SCSS");
  const card = popup(page).locator(".css-card");
  const look = () => card.evaluate((e) => (({ borderRadius, backgroundColor, boxShadow, textAlign }) => JSON.stringify({ borderRadius, backgroundColor, boxShadow, textAlign }))(getComputedStyle(e)));
  const switches = popup(page).getByRole("checkbox");
  await expect(switches).toHaveCount(4);
  const plain = await look();
  for (const box of await switches.all()) {
    await box.check();
    expect(await look()).not.toBe(plain);
    await expect(answer(page).locator("code")).toHaveCount(1);
    await box.uncheck();
    expect(await look()).toBe(plain);
  }
  await switches.first().focus();
  await page.keyboard.press("Space");
  await expect(switches.first()).toBeChecked();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("CSS / SCSS");
});

test("on a phone the card is in view together with the switch that was pressed", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "CSS / SCSS");
  for (const box of await popup(page).getByRole("checkbox").all()) {
    await box.check();
    await expect(popup(page).locator(".css-card")).toBeInViewport({ ratio: 1 });
    await expect(box).toBeInViewport({ ratio: 1 });
  }
});

test("Tailwind CSS: the names shown are the ones that change the card", async ({ page }) => {
  await open(page, "Tailwind CSS");
  const card = popup(page).locator(".css-card");
  const look = () => card.evaluate((e) => JSON.stringify([...getComputedStyle(e)].map((p) => getComputedStyle(e).getPropertyValue(p))));
  const plain = await look();
  const switches = popup(page).getByRole("checkbox");
  await expect(switches).toHaveCount(4);
  for (const box of await switches.all()) {
    await box.check();
    expect(await look()).not.toBe(plain);
    await expect(card).toHaveClass(`css-card ${await answer(page).locator("code").innerText()}`);
    await box.uncheck();
    expect(await look()).toBe(plain);
  }
});

test("React: one press updates the count, the list and the boxes that are left", async ({ page }) => {
  await open(page, "React");
  const box = (name: string) => popup(page).getByRole("checkbox", { name });
  const count = answer(page).locator("[aria-live]");
  await expect(count).toHaveText("Your pile is empty.");
  await box("Dune").check();
  await box("Kindred").check();
  await expect(count).toHaveText("2 of 3 books on your pile.");
  await expect(answer(page).getByRole("listitem")).toHaveText(["Dune", "Kindred"]);
  await expect(answer(page).locator("code")).toHaveText('pile = ["Dune", "Kindred"]');
  await box("The Martian").check();
  await expect(count).toHaveText("3 of 3 books on your pile. It is full.");
  await expect(box("Klara and the Sun")).toBeDisabled();
  await box("Dune").uncheck();
  await expect(box("Klara and the Sun")).toBeEnabled();
  await expect(answer(page).getByRole("listitem")).toHaveText(["Kindred", "The Martian"]);
});

for (const [name, role] of [["SQL", "radio"], ["CSS / SCSS", "checkbox"], ["React", "checkbox"]] as const) {
  test(`${name}: with text at 200% a phone shows what was pressed and the start of the answer`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await open(page, name);
    const controls = popup(page).getByRole(role);
    expect(await controls.count()).toBeGreaterThan(2);
    // Not back to the first question: at this size the others stand between it and the answer.
    for (let i = await controls.count() - 1; i >= (role === "radio" ? 1 : 0); i--) {
      if (await controls.nth(i).isDisabled()) continue;
      await controls.nth(i).check();
      const seen = await popup(page).evaluate((d) => {
        const row = d.querySelector(".walk")!.getBoundingClientRect();
        const box = d.getBoundingClientRect();
        const end = Math.min(box.bottom, row.top);
        const px = (e: Element) => { const r = e.getBoundingClientRect(); return { px: Math.min(end, r.bottom) - Math.max(box.top, r.top), height: r.height }; };
        return { pressed: px(document.activeElement!.closest("label")!), answer: px(d.querySelector(".try-answer")!).px };
      });
      expect(seen.pressed.px).toBeGreaterThanOrEqual(seen.pressed.height - 1);
      expect(seen.answer).toBeGreaterThan(90);
    }
    // The row is at the end, whole, with both buttons as wide as they need.
    const next = popup(page).getByRole("button", { name: /^Next/ });
    await next.scrollIntoViewIfNeeded();
    await expect(next).toBeInViewport({ ratio: 1 });
    expect(await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
  });
}

for (const scheme of ["dark", "light"] as const) {
  for (const name of ["SQL", "CSS / SCSS", "Tailwind CSS", "React"]) {
    test(`${name}: no axe violations with everything on (${scheme})`, async ({ page, cspViolations }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForLoadState("networkidle");
      await open(page, name);
      for (const box of await popup(page).getByRole("checkbox").all()) if (await box.isEnabled()) await box.check();
      await popup(page).getByRole("button", { name: /^Show code/ }).first().click();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
      // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
      cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
    });
  }
}
