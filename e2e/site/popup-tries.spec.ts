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
/** As on Linux and Windows: a scrollbar that takes width, and letters that are drawn a little wider. */
const asOnLinux = (page: Page) =>
  popup(page).evaluate((d) => {
    if (d.getBoundingClientRect().width - d.clientWidth < 15) d.style.borderRight = "15px solid transparent";
    d.style.letterSpacing = "0.03em";
  });
const names = skills.flatMap((s) => [...s.items]);

test.beforeEach(async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("every tool starts without code, and all its examples open and fit on a small phone", async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 320, height: 640 });
  expect(names.length).toBe(46);
  for (const name of names) {
    await open(page, name);
    await expect(title(page)).toHaveText(name);
    await expect(popup(page).locator(".plain p")).toHaveCount(2);
    await expect(popup(page).locator(".popup-code")).toHaveCount(0);
    const eyes = popup(page).getByRole("button", { name: /^(Show|Hide) code/ });
    await expect(eyes).toHaveCount(tools[name]!.examples?.length ?? 0);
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
  await expect(popup(page).locator("[aria-live] table")).toHaveCount(0);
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

test("MongoDB: each kind of thing comes back with its own fields", async ({ page }) => {
  await open(page, "MongoDB");
  const fields = answer(page).getByRole("rowheader");
  const said = answer(page).locator("[aria-live]");
  await expect(fields).toHaveText(["kind", "title", "author", "year"]);
  await popup(page).getByRole("radio", { name: /movie/ }).check();
  await expect(fields).toHaveText(["kind", "title", "director", "minutes"]);
  await expect(answer(page)).toContainText('db.shelf.find({ kind: "movie" })');
  await expect(said).toHaveText("1 movie found. It has no author: it has a director and a length.");
  await popup(page).getByRole("radio", { name: /game/ }).check();
  await expect(fields).toHaveText(["kind", "title", "players"]);
});

test("PostgreSQL has the same questions to try as SQL", async ({ page }) => {
  await open(page, "PostgreSQL");
  await popup(page).getByRole("radio", { name: /2000 or later/ }).check();
  await expect(answer(page).getByRole("row")).toHaveCount(4);
});

for (const [name, pick, says] of [
  ["GitHub Actions", /typing mistake/, "Stopped"],
  ["Terraform", /another region/, "deleted and made again"],
  ["Docker", /only the program/, "does not start"],
  ["GA4", /Search/, "search"],
  ["Code review", /Delete the old/, "risky"],
] as const) {
  test(`${name}: another pick gives another answer, and only the short line is read out`, async ({ page }) => {
    await open(page, name);
    const said = answer(page).locator("[aria-live]");
    await expect(said).not.toContainText(says);
    await popup(page).getByRole("radio", { name: pick }).check();
    await expect(said).toContainText(says);
    await expect(popup(page).locator("[aria-live] table")).toHaveCount(0);
    await expect(answer(page).getByRole("rowheader")).not.toHaveCount(0);
    await expect(title(page)).toHaveText(name);
  });
}

test("Web performance: every switch makes the page faster, and the parts say why", async ({ page }) => {
  await open(page, "Web performance");
  const said = answer(page).locator("[aria-live]");
  const time = async () => Number((await said.textContent())!.match(/^Everything has arrived after about (\d+) seconds\.$/)![1]);
  let before = await time();
  for (const box of await popup(page).getByRole("checkbox").all()) {
    await box.check();
    const now = await time();
    expect(now).toBeLessThan(before);
    before = now;
  }
  await expect(popup(page).locator("[aria-live] table")).toHaveCount(0);
  await page.keyboard.press("ArrowRight"); // No step: that would undo the switches.
  await expect(title(page)).toHaveText("Web performance");
});

test("AI-agent workflows: each switch stops its own mistake, and all three stop them all", async ({ page }) => {
  await open(page, "AI-agent workflows");
  const said = answer(page).locator("[aria-live]");
  const through = answer(page).getByRole("cell", { name: "Reaches customers" });
  await expect(said).toHaveText("3 of the agent's 3 mistakes reach customers.");
  for (const [ask, mistake] of [[/written rules/, /Colors/], [/automatically/, /total/], [/person/, /deletes orders/]] as const) {
    const box = popup(page).getByRole("checkbox", { name: ask });
    await box.check();
    await expect(answer(page).getByRole("row", { name: mistake })).toContainText(/Avoided|Caught/);
    await expect(through).toHaveCount(2);
    await expect(said).toHaveText("2 of the agent's 3 mistakes reach customers.");
    await box.uncheck();
  }
  for (const box of await popup(page).getByRole("checkbox").all()) await box.check();
  await expect(said).toHaveText("None of these mistakes reaches customers.");
  await expect(popup(page).locator("[aria-live] table")).toHaveCount(0);
});

test("a practice is not called a tool that was used, but Jira is one", async ({ page }) => {
  for (const [name, says, not] of [
    ["Mentoring", "Jobs where this was part of my work", "used it"],
    ["Technical writing", "See it for yourself", "Sites built with it"],
    ["Jira", "Jobs where I used it", "part of my work"],
  ]) {
    await open(page, name);
    await expect(popup(page)).toContainText(says);
    await expect(popup(page)).not.toContainText(not);
    await page.keyboard.press("Escape");
  }
});

test("Kubernetes: a new copy takes the place of a stopped one, and the focus stays", async ({ page }) => {
  await page.clock.install();
  await open(page, "Kubernetes");
  const said = popup(page).locator(".try-answer [aria-live]");
  const stop = popup(page).getByRole("button", { name: /^Stop copy/ });
  await expect(stop).toHaveText(["Stop copy 1", "Stop copy 2", "Stop copy 3"]);
  await stop.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(said).toContainText("Copy 2 stopped. 2 copies still run, so the site stays up.");
  await expect(stop).toHaveCount(2);
  await expect(popup(page).getByRole("button", { name: "Copy 4 is starting" })).toBeFocused();
  await page.keyboard.press("Enter"); // The place is empty for a moment: nothing to stop.
  await page.keyboard.press("ArrowRight"); // And no step to the next tool.
  await page.clock.runFor(3000);
  await expect(said).toContainText("Copy 4 took its place. 3 copies are running.");
  await expect(stop).toHaveText(["Stop copy 1", "Stop copy 4", "Stop copy 3"]);
  await expect(stop.nth(1)).toBeFocused();
  await expect(title(page)).toHaveText("Kubernetes");
});

test("Kubernetes: with every copy stopped the site is down, until new ones start", async ({ page }) => {
  await page.clock.install();
  await open(page, "Kubernetes");
  const said = popup(page).locator(".try-answer [aria-live]");
  for (const n of [1, 2, 3]) await popup(page).getByRole("button", { name: `Stop copy ${n}` }).click();
  await expect(said).toContainText("the site is down");
  await page.clock.runFor(3000);
  await expect(said).toContainText("3 copies are running.");
  await expect(popup(page).getByRole("button", { name: /^Stop copy/ })).toHaveText(["Stop copy 4", "Stop copy 5", "Stop copy 6"]);
});

for (const name of ["SQL", "PostgreSQL", "MongoDB", "GitHub Actions", "Docker", "Terraform", "GA4", "Web performance", "AI-agent workflows", "Code review"]) {
  for (const [text, whole] of [[100, true], [200, false]] as const) {
    test(`${name}: on a small phone with text at ${text}% every answer fits${whole ? ", and no word is split" : ""}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await open(page, name);
      await page.evaluate((text) => { document.documentElement.style.fontSize = `${text}%`; }, text);
      await asOnLinux(page);
      for (const pick of await popup(page).locator(".try input").all()) {
        await pick.check();
        const [cut, split] = await answer(page).evaluate((box) => {
          const words = [...box.querySelectorAll("th, td")].flatMap((cell) => {
            const node = cell.firstChild as Text;
            return [...node.data.matchAll(/\S+/g)].map((m) => {
              const range = document.createRange();
              range.setStart(node, m.index);
              range.setEnd(node, m.index + m[0].length);
              return { word: m[0], lines: range.getClientRects().length };
            });
          });
          return [box.scrollWidth - box.clientWidth, words.filter((w) => w.lines > 1).map((w) => w.word)];
        });
        expect(cut).toBe(0);
        if (whole) expect(split).toEqual([]);
      }
    });
  }
}

test("with text at 200% on a small phone no tool is wider than its popup, and Close is in reach", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const text = (size: string) => page.evaluate((size) => { document.documentElement.style.fontSize = size; }, size);
  const tooWide: string[] = [];
  for (const name of names) {
    await open(page, name);
    await expect(title(page)).toHaveText(name);
    await text("200%");
    await asOnLinux(page);
    if (await popup(page).evaluate((d) => d.scrollWidth - d.clientWidth)) tooWide.push(name);
    await page.keyboard.press("Escape");
    await text("");
  }
  expect(tooWide).toEqual([]);
});

test("Tailwind CSS: every single name on the card does something", async ({ page }) => {
  await open(page, "Tailwind CSS");
  for (const box of await popup(page).getByRole("checkbox").all()) await box.check();
  const idle = await popup(page).locator(".css-card").evaluate((card) => {
    const look = () => JSON.stringify([...getComputedStyle(card)].map((p) => getComputedStyle(card).getPropertyValue(p)));
    const all = look();
    return [...card.classList].filter((name) => {
      card.classList.remove(name);
      const same = look() === all;
      card.classList.add(name);
      return same;
    });
  });
  expect(idle).toEqual([]);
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
  // The box that is off can still be reached, so nobody loses the pile or wonders where it went.
  await box("Klara and the Sun").click({ force: true });
  await expect(box("Klara and the Sun")).not.toBeChecked();
  await expect(box("Klara and the Sun")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("React");
  await expect(count).toHaveText("3 of 3 books on your pile. It is full.");
  await box("Dune").uncheck();
  await expect(box("Klara and the Sun")).toBeEnabled();
  await expect(answer(page).getByRole("listitem")).toHaveText(["Kindred", "The Martian"]);
});

// Width, height, text size in percent: also the sizes where the row just sticks, or just does not.
for (const [width, height, text] of [[390, 844, 100], [320, 640, 120], [320, 256, 130], [360, 740, 150], [390, 844, 150], [480, 800, 200], [390, 844, 200]] as const) {
  test(`${width} by ${height}, text at ${text}%: the row never covers what has the focus, and nothing is cut off`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.evaluate((text) => { document.documentElement.style.fontSize = `${text}%`; }, text);
    await open(page, "React");
    // Windows and Linux show a scrollbar that takes width. Where there is none, a border takes as much.
    await popup(page).evaluate((d) => {
      if (d.getBoundingClientRect().width - d.clientWidth < 15) d.style.borderRight = "15px solid transparent";
    });
    const covered: string[] = [];
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      const under = await popup(page).evaluate((d) => {
        const e = document.activeElement!;
        const row = d.querySelector(".walk")!;
        if (!d.contains(e) || row.contains(e)) return "";
        const box = (e.closest("label") ?? e).getBoundingClientRect();
        // At the end of the popup the row is after the content, never over it.
        return box.top >= row.getBoundingClientRect().top - 1 ? e.closest("label")?.textContent ?? e.textContent ?? "" : "";
      });
      if (under) covered.push(under);
    }
    expect(covered).toEqual([]);
    expect(await popup(page).evaluate((d) => Math.max(...[...d.querySelectorAll(".try-ask, .try-answer, .walk-btn")].map((e) => e.getBoundingClientRect().right)) - d.getBoundingClientRect().right)).toBeLessThanOrEqual(0);
    // While it sticks, more than half of the popup is left for the rest, even in the lowest window.
    const [sticks, share] = await popup(page).evaluate((d) => {
      d.scrollTo(0, 0);
      const [row, box] = [d.querySelector(".walk")!.getBoundingClientRect(), d.getBoundingClientRect()];
      return [row.top < box.bottom, row.height / box.height];
    });
    if (sticks) expect(share).toBeLessThan(0.5);
  });
}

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
  for (const name of ["SQL", "CSS / SCSS", "Tailwind CSS", "React", "MongoDB", "GitHub Actions", "Docker", "Terraform", "Kubernetes", "GA4", "Web performance", "AI-agent workflows", "Code review"] as const) {
    test(`${name}: no axe violations with everything on (${scheme})`, async ({ page, cspViolations }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForLoadState("networkidle");
      await open(page, name);
      for (const box of await popup(page).getByRole("checkbox").all()) if (await box.isEnabled()) await box.check();
      if (name === "Kubernetes") {
        await page.clock.install(); // The copy keeps starting while axe looks.
        await popup(page).getByRole("button", { name: "Stop copy 2" }).click();
      }
      if (tools[name]!.examples) await popup(page).getByRole("button", { name: /^Show code/ }).first().click();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
      // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
      cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
    });
  }
}
