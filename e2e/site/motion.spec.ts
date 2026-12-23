import { expect, test } from "../support/fixtures";

const running = () => document.getAnimations().filter((a) => a.playState !== "idle").length;

test("with reduced motion nothing animates and everything is visible", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/portfolio/"]) {
    await page.goto(path);
    expect(await page.evaluate(running), path).toBe(0);
    const hidden = await page.$$eval(".reveal", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
    expect(hidden, path).toBe(0);
  }
});

test("scrolling brings every section fully in", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  // Control: the animations are really there, or the checks below prove nothing.
  expect(await page.evaluate(running)).toBeGreaterThan(5);
  const items = page.locator(".reveal");
  const count = await items.count();
  expect(count).toBeGreaterThan(15);
  for (let i = 0; i < count; i++) {
    await items.nth(i).evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(items.nth(i)).toHaveCSS("opacity", "1");
  }
});

test("only transform and opacity are animated, and nothing loops", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  await page.goto("/");
  const found = await page.evaluate(() =>
    document.getAnimations().map((a) => {
      const effect = a.effect as KeyframeEffect;
      return { props: effect.getKeyframes().flatMap((k) => Object.keys(k)), loops: effect.getTiming().iterations === Infinity };
    }),
  );
  const allowed = new Set(["transform", "opacity", "offset", "easing", "composite", "computedOffset"]);
  expect(found.flatMap((f) => f.props).filter((p) => !allowed.has(p))).toEqual([]);
  expect(found.some((f) => f.loops)).toBe(false);
});
