import { calendlyCalls, expect, test } from "../support/fixtures";

const THEMED = "https://calendly.com/xyian?background_color=020202&text_color=ffc576&primary_color=ffc576";

test("Calendly's badge replaces the plain link only after the page has loaded", async ({ page, calendlyRequests }) => {
  // The prerendered page ships the plain link in the corner and no Calendly script.
  const html = await (await page.request.get("/")).text();
  expect(html).toMatch(/<a href="https:\/\/calendly\.com\/xyian"[^>]*class="[^"]*booking-badge/);
  expect(html).not.toContain("widget.js");
  await page.goto("/");
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  await expect(page.locator("a.booking-badge")).toHaveCount(0);
  const badge = (await calendlyCalls(page)).find(([kind]) => kind === "badge");
  expect(badge?.[1]).toMatchObject({ url: THEMED, text: "Book a Call", color: "#ffc576", textColor: "#060606", branding: false });
  expect(calendlyRequests.some((u) => u.endsWith("/widget.js"))).toBe(true);
});

test("client-side navigation keeps exactly one badge", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
});

test("a Book a Call button opens the themed popup", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/contact/");
  await page.getByRole("main").getByRole("link", { name: "Book a Call" }).click();
  await expect(page.locator(".calendly-overlay")).toHaveCount(1);
  expect((await calendlyCalls(page)).find(([kind]) => kind === "popup")?.[1]).toEqual({ url: THEMED });
  await expect(page).toHaveURL(/\/contact\/$/);
});

test("visitors with Save-Data on get the plain link and no Calendly download", async ({ page, calendlyRequests }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(2500);
  await expect(page.locator("a.booking-badge")).toHaveCount(1);
  expect(calendlyRequests).toEqual([]);
});

test("the Booking page embeds the themed scheduler", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/booking/");
  await expect(page.locator("[data-booking-inline] iframe")).toHaveCount(1);
  expect((await calendlyCalls(page)).find(([kind]) => kind === "inline")?.[1]).toEqual({ url: THEMED });
});

test("without Calendly the Booking page still offers the link", async ({ page }) => {
  await page.route(/calendly\.com/, (route) => route.abort());
  await page.goto("/booking/");
  await expect(page.getByText("The scheduler could not load here.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my calendar on Calendly" })).toHaveAttribute("href", "https://calendly.com/xyian");
});
