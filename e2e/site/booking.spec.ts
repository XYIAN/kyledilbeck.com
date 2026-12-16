import { calendlyCalls, expect, STUB, test } from "../support/fixtures";

const THEMED = "https://calendly.com/xyian?background_color=020202&text_color=ffc576&primary_color=ffc576";
// The WordPress Booking page's inline settings.
const INLINE =
  "https://calendly.com/xyian?hide_landing_page_details=1&hide_gdpr_banner=1&background_color=1a1a1a&text_color=ffc576&primary_color=f4a132";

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

test("visitors with Save-Data on load nothing from Calendly until they click", async ({ page, calendlyRequests }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(2500);
  await expect(page.locator("a.booking-badge")).toHaveCount(1);
  // Hover and keyboard focus do not prefetch for them either.
  const inline = page.getByRole("main").getByRole("link", { name: "Book a Call" }).first();
  await inline.hover();
  await inline.focus();
  await page.locator("a.booking-badge").focus();
  await page.waitForTimeout(500);
  expect(calendlyRequests).toEqual([]);
  // A click is a request to book: Calendly loads and the popup opens.
  await inline.click();
  await expect(page.locator(".calendly-overlay")).toHaveCount(1);
  expect(calendlyRequests.some((u) => u.endsWith("/widget.js"))).toBe(true);
});

test("the Booking page embeds the scheduler at full height with the WordPress settings", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/booking/");
  const frame = page.locator("[data-booking-inline] iframe");
  await expect(frame).toHaveCount(1);
  expect((await calendlyCalls(page)).find(([kind]) => kind === "inline")?.[1]).toEqual({ url: INLINE });
  // Regression: the frame was 150px tall when its box had only a minimum height.
  expect((await frame.boundingBox())!.height).toBeGreaterThanOrEqual(690);
});

test("without Calendly the Booking page still offers the link", async ({ page }) => {
  await page.route(/calendly\.com/, (route) => route.abort());
  await page.goto("/booking/");
  await expect(page.getByText("The scheduler could not load here.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my calendar on Calendly" })).toHaveAttribute("href", "https://calendly.com/xyian");
});

test("the skip link stays the first Tab stop once Calendly's badge is in", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  // The badge is at the end of <body>, where the plain link was.
  expect(await page.evaluate(() => document.body.lastElementChild?.classList.contains("calendly-badge-widget"))).toBe(true);
});

test("keyboard focus on the plain link moves to Calendly's badge when it swaps in", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route(/widget\.js$/, async (route) => {
    await gate;
    await route.fulfill({ contentType: "text/javascript", body: STUB });
  });
  await page.goto("/");
  await page.locator("a.booking-badge").focus();
  release();
  const badge = page.locator(".calendly-badge-content");
  await expect(badge).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".calendly-overlay")).toHaveCount(1);
});

test("a click opens calendly.com after 3 s if Calendly's script hangs", async ({ page, calendlyRequests }) => {
  await page.route(/widget\.js$/, () => {}); // never answers
  await page.goto("/contact/");
  const started = Date.now();
  await page.getByRole("main").getByRole("link", { name: "Book a Call" }).click();
  await expect.poll(() => calendlyRequests.includes("https://calendly.com/xyian"), { timeout: 8000 }).toBe(true);
  expect(Date.now() - started).toBeGreaterThanOrEqual(2500);
});

test("if the scheduler fails after loading, the Booking page still offers the link", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.route(/widget\.js$/, (route) =>
    route.fulfill({ contentType: "text/javascript", body: `${STUB}\nwindow.Calendly.initInlineWidget = () => { throw new Error("stub failure"); };` }),
  );
  await page.goto("/booking/");
  await expect(page.getByText("The scheduler could not load here.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my calendar on Calendly" })).toHaveAttribute("href", "https://calendly.com/xyian");
});
