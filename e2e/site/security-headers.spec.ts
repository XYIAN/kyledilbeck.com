import { expect, test } from "../support/fixtures";

// Every test in the suite also fails on any CSP violation (see cspViolations in fixtures.ts).
test("pages send the security headers and a hash-based script policy", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  for (const path of ["/", "/contact/", "/booking/"]) {
    const res = await page.goto(path);
    const h = res!.headers();
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(h["strict-transport-security"], path).toBe("max-age=31536000");
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["x-robots-tag"], path).toBe("noindex");
    expect(h["permissions-policy"], path).toBe("camera=(), microphone=(), geolocation=()");
    const meta = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
    const scriptSrc = meta!.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src"))!;
    expect(scriptSrc, path).not.toContain("'unsafe-inline'");
    expect(scriptSrc, path).toMatch(/'sha256-[A-Za-z0-9+/]+=*'/);
    expect(meta, path).toContain("frame-src https://calendly.com");
    await page.waitForLoadState("networkidle");
    // The badge (and on /booking/ the scheduler) loaded under the policy.
    await expect(page.locator(".calendly-badge-widget")).toHaveCount(1);
  }
  await page.getByRole("main").locator("[data-booking-inline] iframe").waitFor();
});

test("an inline script that is not in the build is blocked", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  await page.goto("/");
  const ran = await page.evaluate(() => {
    const s = document.createElement("script");
    s.textContent = "window.__injected = true";
    document.body.appendChild(s);
    return (window as unknown as { __injected?: boolean }).__injected === true;
  });
  expect(ran).toBe(false);
  await expect.poll(() => cspViolations.length).toBeGreaterThan(0);
  cspViolations.length = 0; // expected here; the auto check after the test must not fail on it
});
