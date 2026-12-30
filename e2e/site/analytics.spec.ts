import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const LIVE = "https://kyledilbeck.com";

const COUNT = "https://www.google-analytics.com/g/collect";
// Stand-in for Google's tag. Like the real one it only reads entries that are `arguments` objects, and sends one counting request.
const TAG = `
const isCall = (a) => Object.prototype.toString.call(a) === "[object Arguments]";
if (window.dataLayer.some((a) => isCall(a) && a[0] === "config")) fetch("${COUNT}", { method: "POST", mode: "no-cors" });
window.__gtagLoaded = true;`;

/** Serves the build at the live address, inside the test only, and lists what is asked of Google. */
async function live(page: Page, baseURL: string): Promise<string[]> {
  const google: string[] = [];
  await page.route(`${LIVE}/**`, async (route) =>
    route.fulfill({ response: await route.fetch({ url: route.request().url().replace(LIVE, baseURL) }) }),
  );
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
    google.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: TAG });
  });
  return google;
}

const badge = (page: Page) => expect(page.locator(".calendly-badge-widget")).toHaveCount(1);

const banner = (page: Page) => page.getByRole("region", { name: "Cookie choice" });
const button = (page: Page, name: string) => banner(page).getByRole("button", { name, exact: true });
const footer = (page: Page) => page.getByRole("contentinfo").getByRole("button", { name: "Cookie choice" });
const SCRIPT = "https://www.googletagmanager.com/gtag/js?id=G-HVHTDEQ8P9";

test("nothing is asked of Google before a yes; then it counts once, without advertising features, and does not ask again", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.goto(`${LIVE}/`);
  await expect(banner(page)).toBeVisible();
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
  await button(page, "Accept").click();
  await expect(banner(page)).toHaveCount(0);
  await page.waitForFunction(() => (window as unknown as { __gtagLoaded?: boolean }).__gtagLoaded);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(`${LIVE}/contact/`);
  // The second request only gets out if the security policy lets it.
  await expect.poll(() => google).toEqual([SCRIPT, COUNT]);
  const config = await page.evaluate(() => (window.dataLayer as ArrayLike<unknown>[]).map((a) => Array.from(a)).filter((a) => a[0] === "config"));
  expect(config).toEqual([["config", "G-HVHTDEQ8P9", { allow_google_signals: false, allow_ad_personalization_signals: false }]]);
  await page.reload();
  await expect.poll(() => google.length).toBe(4);
  await expect(banner(page)).toHaveCount(0);
});

test("a no is kept, and nothing is ever asked of Google", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.goto(`${LIVE}/`);
  await button(page, "Decline").click();
  await expect(banner(page)).toHaveCount(0);
  await page.reload();
  await expect(footer(page)).toBeVisible();
  await badge(page);
  await page.waitForTimeout(500);
  await expect(banner(page)).toHaveCount(0);
  expect(google).toEqual([]);
});

test("the footer changes a yes into a no: counting stops, the cookies go, and the focus comes back", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.goto(`${LIVE}/`);
  await button(page, "Accept").click();
  await page.waitForFunction(() => (window as unknown as { __gtagLoaded?: boolean }).__gtagLoaded);
  // As Google's script sets them.
  await page.context().addCookies(["_ga", "_ga_HVHTDEQ8P9"].map((name) => ({ name, value: "x", domain: ".kyledilbeck.com", path: "/" })));
  await footer(page).focus();
  await page.keyboard.press("Enter");
  await expect(banner(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(button(page, "Decline")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(footer(page)).toBeFocused();
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)["ga-disable-G-HVHTDEQ8P9"])).toBe(true);
  expect((await page.context().cookies(LIVE)).filter((c) => c.name.startsWith("_ga"))).toEqual([]);
  const before = google.length;
  await page.reload();
  await badge(page);
  await page.waitForTimeout(500);
  expect(google.length).toBe(before);
});

test("a visitor who sends Global Privacy Control is not counted and not asked", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await page.goto(`${LIVE}/`);
  await badge(page);
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
  await expect(banner(page)).toHaveCount(0);
  await expect(footer(page)).toHaveCount(0);
});

test("a copy at any other address is not counted and does not ask", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.goto("/");
  await badge(page);
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
  await expect(banner(page)).toHaveCount(0);
  await expect(footer(page)).toHaveCount(0);
});

for (const [width, height, text] of [[320, 640, 100], [320, 640, 200], [390, 844, 100], [768, 1024, 100], [1280, 800, 100]] as const) {
  test(`the banner at ${width} px with text at ${text}%: both buttons can be pressed, Book a Call stays free`, async ({ page, calendlyRequests, baseURL }) => {
    void calendlyRequests;
    await live(page, baseURL!);
    await page.setViewportSize({ width, height });
    await page.goto(`${LIVE}/`);
    await badge(page);
    await expect(banner(page)).toBeVisible();
    await page.evaluate((text) => { document.documentElement.style.fontSize = `${text}%`; }, text);
    const call = page.locator(".calendly-badge-content");
    const box = (await banner(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(Math.floor(box.height)).toBeLessThanOrEqual(height / 2);
    expect(await banner(page).evaluate((b) => b.scrollWidth - b.clientWidth)).toBe(0);
    // Playwright presses the middle and fails if something else is on top there.
    await call.click({ trial: true });
    // On a phone the whole banner is above it, on wider screens the buttons are to the left of it.
    const [accept, corner] = [(await button(page, "Accept").boundingBox())!, (await call.boundingBox())!];
    if (width < 768) expect(box.y + box.height).toBeLessThanOrEqual(corner.y);
    else expect(accept.x + accept.width).toBeLessThanOrEqual(corner.x);
    // The two are equals: the same size and the same look.
    const looks = await banner(page).getByRole("button").evaluateAll((all) => all.map((b) => { const { backgroundColor, color, borderColor } = getComputedStyle(b); return [backgroundColor, color, borderColor, Math.round(b.getBoundingClientRect().width)].join(); }));
    expect(looks).toHaveLength(2);
    expect(looks[0]).toBe(looks[1]);
    // On a computer the first thing to press on the page is free.
    if (width === 1280) await page.locator(".hero").getByRole("link", { name: "Get in touch" }).click({ trial: true, timeout: 2000 });
    // At the end of the page nothing of the footer is stuck behind the banner. With large text on the smallest phone the
    // header and the banner leave too little between them: there the footer has to wait for the answer.
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    if (text === 100) await footer(page).click({ trial: true });
    await button(page, "Accept").click({ trial: true });
    await button(page, "Decline").click();
    await footer(page).click({ trial: true });
  });
}

for (const colorScheme of ["dark", "light"] as const) {
  test(`the banner has no axe violations (${colorScheme})`, async ({ page, calendlyRequests, baseURL, cspViolations }) => {
    void calendlyRequests;
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await live(page, baseURL!);
    await page.goto(`${LIVE}/`);
    await expect(banner(page)).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude(".calendly-badge-widget").analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    // As in accessibility.spec.ts: axe's own fetch of Calendly's stylesheet is blocked by our policy.
    cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !(/widget\.css/.test(v) && /connect-src|Connecting to/.test(v))));
  });
}
