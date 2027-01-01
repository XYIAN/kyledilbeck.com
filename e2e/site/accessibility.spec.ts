import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "../support/fixtures";

const pages = ["/", "/portfolio/", "/portfolio/gatewright/", "/portfolio/motion-lab/", "/portfolio/pharos/", "/portfolio/beak-mode/", "/portfolio/xy-color-lab/", "/contact/", "/booking/", "/built/", "/privacy/", "/meeting-confirmation/", "/no-such-page/"];

// WCAG 2.2 AA per xy-standards/user-interface/accessibility.md, in both colour schemes.
for (const scheme of ["light", "dark"] as const) {
  for (const path of pages) {
    test(`${path} has no axe violations (${scheme})`, async ({ page, calendlyRequests, cspViolations }) => {
      void calendlyRequests;
      // Reduced motion shows every section at full opacity; axe skips text that has not faded in yet.
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // Calendly's own widgets (stubbed here) are third-party markup.
        .exclude(".calendly-badge-widget")
        .exclude("[data-booking-inline] iframe")
        .analyze();
      // axe-core fetches each cross-origin stylesheet itself to read its rules, and the page's
      // connect-src 'self' blocks that. Only axe's own fetch of Calendly's stylesheet is dropped
      // here; any other violation still fails the test.
      const axeFetch = (v: string) => /widget\.css/.test(v) && /connect-src|Connecting to/.test(v);
      cspViolations.splice(0, cspViolations.length, ...cspViolations.filter((v) => !axeFetch(v)));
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

for (const width of [320, 360, 390, 768, 1024, 1280]) {
  test(`no page is wider than the screen at ${width} px`, async ({ page, calendlyRequests }) => {
    test.slow(); // Visits every page.
    void calendlyRequests;
    // Still, so the glow behind the portrait is at its full size.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      await page.goto(path);
      // Against the size we set: on touch devices window.innerWidth grows with a page that is too wide.
      expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth)), path).toBe(width);
    }
  });
}
