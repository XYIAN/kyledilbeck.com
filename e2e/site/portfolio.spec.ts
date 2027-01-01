import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";
import { topLink } from "../support/menu";

// Design: docs/portfolio-plan.md.
const FEATURED = ["Gatewright", "Motion Lab", "Mumbo Beatz", "Juan Ruiz Sourcing"];
const CLIENT = ["Mumbo Beatz", "Juan Ruiz Sourcing", "Bluon"];
const OWN = ["Gatewright", "Motion Lab", "Pharos", "Beak Mode", "XY Color Lab", "Open source"];
const shown = (page: Page) => page.locator(".work-card h2:visible");
const titles = (page: Page) => shown(page).allInnerTexts();
const buttons = (page: Page) => page.getByRole("group", { name: "Show projects" }).getByRole("button");
const button = (page: Page, name: string) => buttons(page).filter({ hasText: name });
const line = (page: Page) => page.locator(".work-count");

test("the page opens on the featured cards, and each button shows its own", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  expect(await titles(page)).toEqual(FEATURED);
  await expect(line(page)).toHaveText("Featured: 4 of 9 projects");
  const names = ["Featured 4 projects", "All 9 projects", "Client sites 3 projects", "My own work 6 projects"];
  await expect(buttons(page)).toHaveCount(names.length);
  for (const [i, name] of names.entries()) {
    await expect(buttons(page).nth(i)).toHaveAccessibleName(name);
    await expect(buttons(page).nth(i)).toHaveAttribute("aria-pressed", String(i === 0));
  }
  await button(page, "Client sites").click();
  expect(await titles(page)).toEqual(CLIENT);
  await expect(line(page)).toHaveText("Client sites: 3 of 3 projects");
  await expect(line(page)).toHaveRole("status"); // Read out when it changes.
  await expect(button(page, "Client sites")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "Featured")).toHaveAttribute("aria-pressed", "false");
  await button(page, "All").click();
  expect(await titles(page)).toEqual([...FEATURED, "Pharos", "Beak Mode", "XY Color Lab", "Bluon"]);
  expect(cspViolations).toEqual([]);
});

test("the buttons work by keyboard and keep the focus", async ({ page, browserName, calendlyRequests }) => {
  void calendlyRequests;
  // As it comes, Safari on a Mac goes to buttons with Option+Tab only.
  const option = browserName === "webkit" ? "Alt+" : "";
  await page.goto("/portfolio/");
  await button(page, "Featured").focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press(`${option}Tab`);
  await expect(button(page, "My own work")).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await titles(page)).toEqual(OWN);
  await expect(button(page, "My own work")).toBeFocused();
  await page.keyboard.press(`${option}Shift+Tab`);
  await page.keyboard.press("Space");
  expect(await titles(page)).toEqual(CLIENT);
});

test("the view is in the address: it can be shared and reloaded, and one press of Back leaves the page", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/contact/");
  await page.goto("/portfolio/");
  await button(page, "My own work").click();
  await button(page, "Client sites").click();
  await expect(page).toHaveURL(/\/portfolio\/\?show=client$/);
  await page.reload();
  await expect(shown(page)).toHaveText(CLIENT);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://kyledilbeck.com/portfolio/");
  await button(page, "Featured").click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await button(page, "Client sites").click();
  await page.goBack();
  await expect(page).toHaveURL(/\/contact\/$/);
  await page.goForward();
  await expect(shown(page)).toHaveText(CLIENT);
  // The link to the page in the header means the page as it opens.
  await (await topLink(page, "Portfolio")).click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await expect(shown(page)).toHaveText(FEATURED);
});

test("an unknown view in the address shows the featured cards", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/portfolio/?show=nothing");
  await expect(button(page, "Featured")).toHaveAttribute("aria-pressed", "true");
  expect(await titles(page)).toEqual(FEATURED);
});

test("without JavaScript all cards show, and no buttons that do nothing", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/portfolio/");
  await expect(page.locator(".work-card:visible")).toHaveCount(9);
  await expect(buttons(page)).toHaveCount(0);
  await expect(line(page)).toBeHidden();
  await context.close();
});

test("a card that is not shown fetches nothing, and a running clip pauses when its card goes", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  const asked: string[] = [];
  page.on("request", (r) => {
    if (/\/(clips|images\/work)/.test(r.url())) asked.push(new URL(r.url()).pathname);
  });
  await page.setViewportSize({ width: 1280, height: 3000 }); // Everything is on the screen, so only the view decides.
  // Today's cards outside the opening view are drawings. So take Featured from two cards with files, in the page's HTML.
  await page.route("**/portfolio/", async (route) => {
    const answer = await route.fetch();
    const html = (await answer.text()).replace("</head>", "<style id=held>.work-card:nth-child(2), .work-card:nth-child(3) { display: none }</style></head>");
    await route.fulfill({ response: answer, body: html });
  });
  await page.goto("/portfolio/");
  const runs = () => page.locator("video").first().evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0);
  await expect.poll(runs).toBe(true);
  await button(page, "Client sites").click();
  await expect.poll(runs).toBe(false);
  await button(page, "Featured").click();
  await expect.poll(runs).toBe(true);
  expect(asked.filter((a) => /motion-lab|mumbo/.test(a))).toEqual([]);
  await page.evaluate(() => document.getElementById("held")!.remove());
  await expect.poll(() => asked.filter((a) => /motion-lab|mumbo/.test(a)).length).toBeGreaterThanOrEqual(3);
});

const more = (page: Page) => page.getByRole("button", { name: /^Show \d+ more projects?$/ });

/** The page with fewer cards at a time, so that the nine real cards are enough to see "Show more" at work. */
async function openInSteps(page: Page, step: number, address = "/portfolio/") {
  await page.route(/\/portfolio\/(\?.*)?$/, async (route) => {
    if (route.request().resourceType() !== "document") return route.continue(); // Next.js asks for the page ahead of time.
    const answer = await route.fetch();
    const html = await answer.text();
    const parts = html.split('\\"step\\":8');
    expect(parts).toHaveLength(2);
    // The changed script no longer has the hash that the page's policy asks for.
    await route.fulfill({ response: answer, body: parts.join(`\\"step\\":${step}`).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, "") });
  });
  await page.goto(address);
}

test("Show more on the opening view brings the other cards below, and the focus goes to the first of them", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  await expect(more(page)).toHaveAccessibleName("Show 4 more projects");
  await more(page).focus();
  await page.keyboard.press("Enter");
  expect(await titles(page)).toEqual([...FEATURED, "Pharos", "Beak Mode", "XY Color Lab", "Bluon"]);
  await expect(page.getByRole("heading", { name: "Pharos" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Pharos" })).toBeInViewport();
  await expect(line(page)).toHaveText("All: 8 of 9 projects");
  await expect(button(page, "All")).toHaveAttribute("aria-pressed", "true");
  await expect(more(page)).toHaveAccessibleName("Show 1 more project");
  await more(page).click();
  await expect(page.getByRole("heading", { name: "Open source" })).toBeFocused();
  await expect(line(page)).toHaveText("All: 9 of 9 projects");
  await expect(more(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\?show=all$/);
  // Nothing more to show in a category either.
  await button(page, "Client sites").click();
  await expect(more(page)).toHaveCount(0);
});

test("Show more adds a few at a time until all are there, and a switch starts again", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await openInSteps(page, 2, "/portfolio/?show=all");
  await expect(line(page)).toHaveText("All: 2 of 9 projects");
  await more(page).click();
  expect(await titles(page)).toEqual(FEATURED);
  await expect(line(page)).toHaveText("All: 4 of 9 projects");
  await expect(page.getByRole("heading", { name: "Mumbo Beatz" })).toBeFocused();
  await button(page, "My own work").click();
  await expect(line(page)).toHaveText("My own work: 2 of 6 projects");
  await expect(more(page)).toHaveAccessibleName("Show 2 more projects");
  await more(page).click();
  await expect(more(page)).toHaveAccessibleName("Show 2 more projects");
  await more(page).click();
  expect(await titles(page)).toEqual(OWN);
  await expect(more(page)).toHaveCount(0);
  await button(page, "All").click();
  await expect(line(page)).toHaveText("All: 2 of 9 projects");
});

test("a card held back fetches nothing until Show more brings it", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  const client = () => asked.filter((a) => /work-(mumbo|juan)/.test(a)).length;
  await page.setViewportSize({ width: 1280, height: 3000 });
  await openInSteps(page, 1, "/portfolio/?show=own");
  await expect(line(page)).toHaveText("My own work: 1 of 6 projects");
  await page.waitForTimeout(1500);
  // The page opened on Featured for a moment, so count from here.
  asked.length = 0;
  await page.waitForTimeout(500);
  expect(client()).toBe(0);
  expect(await page.locator("video").evaluateAll((all) => all.map((v) => !(v as HTMLVideoElement).paused))).toEqual([true, false, false, false, false]);
  await more(page).click();
  await expect.poll(() => page.locator("video").evaluateAll((all) => all.map((v) => !(v as HTMLVideoElement).paused))).toEqual([true, true, false, false, false]);
});

test("without JavaScript there is no Show more", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/portfolio/");
  await expect(more(page)).toHaveCount(0);
  await context.close();
});

test("new cards rise once, those that stay do not move, and with motion off nothing does", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/portfolio/");
  await page.waitForTimeout(1500);
  const moving = () => page.locator(".work-card:visible").evaluateAll((all) => all.map((c) => getComputedStyle(c).animationName !== "none"));
  expect(await moving()).toEqual([false, false, false, false]);
  await button(page, "All").click();
  expect(await moving()).toEqual([false, false, false, false, true, true, true, true]);
  await page.getByRole("contentinfo").getByRole("button", { name: "Stop animations" }).evaluate((b: HTMLElement) => b.click());
  await button(page, "Client sites").click();
  expect(await moving()).toEqual([false, false, false]);
});

for (const theme of ["blue-dark", "blue-light", "gold-dark", "gold-light", "terminal"]) {
  test(`axe finds nothing on the buttons in the ${theme} theme`, async ({ page, calendlyRequests, cspViolations }) => {
    void calendlyRequests;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/portfolio/");
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    await button(page, "Client sites").click();
    const results = await new AxeBuilder({ page }).include(".work-views").include(".work-count").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    cspViolations.length = 0; // As in accessibility.spec.ts: only axe's own fetch of a stylesheet.
    expect(results.violations.map((v) => v.id)).toEqual([]);
    // Not by color alone.
    const line = (name: string) => button(page, name).evaluate((b) => getComputedStyle(b.querySelector(".work-view")!).textDecorationLine);
    expect([await line("Client sites"), await line("All")]).toEqual(["underline", "none"]);
  });
}

test("the buttons are big enough and fit with large text on a small phone", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/portfolio/");
  for (const box of await buttons(page).evaluateAll((all) => all.map((b) => b.getBoundingClientRect().toJSON()))) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  for (const box of await buttons(page).evaluateAll((all) => all.map((b) => ({ right: b.getBoundingClientRect().right, cut: b.scrollWidth - b.clientWidth })))) {
    expect(box.right).toBeLessThanOrEqual(320);
    expect(box.cut).toBeLessThanOrEqual(0);
  }
});
