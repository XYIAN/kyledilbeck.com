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

test("the live address loads Google Analytics once, without advertising features", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.goto(`${LIVE}/`);
  await page.waitForFunction(() => (window as unknown as { __gtagLoaded?: boolean }).__gtagLoaded);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(`${LIVE}/contact/`);
  // The second request only gets out if the security policy lets it.
  await expect.poll(() => google).toEqual(["https://www.googletagmanager.com/gtag/js?id=G-HVHTDEQ8P9", COUNT]);
  const config = await page.evaluate(() => (window.dataLayer as ArrayLike<unknown>[]).map((a) => Array.from(a)).filter((a) => a[0] === "config"));
  expect(config).toEqual([["config", "G-HVHTDEQ8P9", { allow_google_signals: false, allow_ad_personalization_signals: false }]]);
});

test("a visitor who sends Global Privacy Control is not counted", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await page.goto(`${LIVE}/`);
  await badge(page);
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
});

test("a copy at any other address is not counted", async ({ page, calendlyRequests, baseURL }) => {
  void calendlyRequests;
  const google = await live(page, baseURL!);
  await page.goto("/");
  await badge(page);
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
});
