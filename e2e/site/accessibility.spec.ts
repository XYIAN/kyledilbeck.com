import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "../support/fixtures";

const pages = ["/", "/portfolio/", "/contact/", "/booking/", "/meeting-confirmation/", "/no-such-page/"];

// WCAG 2.2 AA per xy-standards/user-interface/accessibility.md, in both colour schemes.
for (const scheme of ["light", "dark"] as const) {
  for (const path of pages) {
    test(`${path} has no axe violations (${scheme})`, async ({ page, calendlyRequests }) => {
      void calendlyRequests;
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // Calendly's own widgets (stubbed here) are third-party markup.
        .exclude(".calendly-badge-widget")
        .exclude("[data-booking-inline] iframe")
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}

test("the skip link is the first stop and moves focus to the main content", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("no page scrolls sideways", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  for (const path of pages) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
