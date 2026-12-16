import { expect, test } from "../support/fixtures";

test("pages send the security headers and break no Content Security Policy rule", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  const violations: string[] = [];
  page.on("console", (m) => {
    if (/Content Security Policy/i.test(m.text())) violations.push(m.text());
  });
  for (const path of ["/", "/contact/", "/booking/"]) {
    const res = await page.goto(path);
    const h = res!.headers();
    expect(h["content-security-policy"], path).toContain("frame-src https://calendly.com");
    expect(h["strict-transport-security"], path).toBe("max-age=31536000");
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["x-robots-tag"], path).toBe("noindex");
    expect(h["permissions-policy"], path).toBe("camera=(), microphone=(), geolocation=()");
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    await page.waitForLoadState("networkidle");
    // The badge (and on /booking/ the scheduler) loaded under the policy.
    await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  }
  await page.getByRole("main").locator("[data-booking-inline] iframe").waitFor();
  expect(violations).toEqual([]);
});
