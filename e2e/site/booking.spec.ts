import { calendlyCalls, expect, STUB, test } from "../support/fixtures";
import { topLink } from "../support/menu";

// The colours of the blue themes (src/styles/themes/palettes); the browser's default scheme is light.
const LIGHT = "https://calendly.com/xyian?background_color=ffffff&text_color=0b1b36&primary_color=1d5fd1";
const DARK = "https://calendly.com/xyian?background_color=080c14&text_color=edf3fc&primary_color=7cb8f5";
// The WordPress Booking page's inline settings, in the theme's colours.
const INLINE =
  "https://calendly.com/xyian?hide_landing_page_details=1&hide_gdpr_banner=1&background_color=e9f1fc&text_color=0b1b36&primary_color=1d5fd1";

test("Calendly's badge replaces the plain link only after the page has loaded", async ({ page, calendlyRequests }) => {
  // The prerendered page ships the plain link in the corner and no Calendly script.
  const html = await (await page.request.get("/")).text();
  expect(html).toMatch(/<a href="https:\/\/calendly\.com\/xyian"[^>]*class="[^"]*booking-badge/);
  expect(html).not.toContain("widget.js");
  await page.goto("/");
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  await expect(page.locator("a.booking-badge")).toHaveCount(0);
  const badge = (await calendlyCalls(page)).find(([kind]) => kind === "badge");
  expect(badge?.[1]).toMatchObject({ url: LIGHT, text: "Book a Call", color: "#1d5fd1", textColor: "#ffffff", branding: false });
  expect(calendlyRequests.some((u) => u.endsWith("/widget.js"))).toBe(true);
});

test("the badge and its popup follow the theme, by the button and by the system", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  const badge = page.locator(".calendly-badge-content");
  await expect(badge).toHaveCSS("background-color", "rgb(29, 95, 209)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(badge).toHaveCSS("background-color", "rgb(124, 184, 245)");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(badge).toHaveCSS("background-color", "rgb(29, 95, 209)");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(badge).toHaveCSS("background-color", "rgb(124, 184, 245)");
  await expect(badge).toHaveCSS("color", "rgb(6, 16, 29)");
  await badge.click();
  expect((await calendlyCalls(page)).findLast(([kind]) => kind === "popup")?.[1]).toEqual({ url: DARK });
  // Still one badge, still last in <body>, so the skip link stays the first Tab stop.
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  expect(await page.evaluate(() => document.querySelector(".calendly-badge-widget")?.compareDocumentPosition(document.querySelector("main")!))).toBe(2);
});

test("client-side navigation keeps exactly one badge", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  await (await topLink(page, "Contact")).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
});

test("a Book a Call button opens the themed popup", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/contact/");
  await page.getByRole("main").getByRole("link", { name: "Book a Call" }).click();
  await expect(page.locator(".calendly-overlay")).toHaveCount(1);
  expect((await calendlyCalls(page)).find(([kind]) => kind === "popup")?.[1]).toEqual({ url: LIGHT });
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

test("Calendly's frames show the page behind them in the dark theme, not a white box", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/booking/");
  const inline = page.locator("[data-booking-inline] iframe");
  await expect(inline).toHaveCount(1);
  await expect(inline).toHaveCSS("color-scheme", "light");
  await expect(page.frameLocator("[data-booking-inline] iframe").getByText("Stub")).toBeVisible();
  // The stub page has no background, so any colour here is the browser's backdrop.
  const pixel = await inline.evaluate((f) => {
    const { x, y } = f.getBoundingClientRect();
    return { x: x + 40, y: y + 40, width: 1, height: 1 };
  });
  const shot = (await page.screenshot({ clip: pixel })).toString("base64");
  const rgb = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d")!;
    c.drawImage(img, 0, 0);
    return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, shot);
  expect(Math.max(...rgb), `colour behind the frame: ${rgb}`).toBeLessThan(80);
  // The popup comes last: it starts the flying stars, and one of them crossing the pixel looks like a bright backdrop.
  await page.locator(".calendly-badge-content").click();
  await expect(page.locator(".calendly-overlay iframe")).toHaveCSS("color-scheme", "light");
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
