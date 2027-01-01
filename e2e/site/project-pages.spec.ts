import { expect, test } from "../support/fixtures";

// Design: docs/project-pages.md.
test("a card leads to the project's page through its dialog, and its clip button still works on the card", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio/");
  const card = page.locator(".work-card").first();
  // A real press at the button's place: the link that covers the card must not take it.
  await card.getByRole("button", { name: "Play the clip of Gatewright" }).click();
  await expect(card.getByRole("button", { name: "Pause the clip of Gatewright" })).toBeVisible();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  // The link covers the card, so press at the place of the text, as a visitor does.
  const blurb = card.getByText("A space game for the browser");
  await blurb.scrollIntoViewIfNeeded();
  const text = (await blurb.boundingBox())!;
  await page.mouse.click(text.x + text.width / 2, text.y + text.height / 2);
  await page.getByRole("dialog").getByRole("link", { name: "Its own page" }).click();
  await expect(page).toHaveURL(/\/portfolio\/gatewright\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gatewright");
  await page.getByRole("main").getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  expect(errors).toEqual([]);
  expect(cspViolations).toEqual([]);
});

test("the clip plays on the page, and stays a still for those who ask for less motion", async ({ page, calendlyRequests, cspViolations }) => {
  void calendlyRequests;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const films: string[] = [];
  page.on("request", (r) => {
    if (/\/clips\/.*\.(mp4|webm)$/.test(r.url())) films.push(r.url());
  });
  const runs = () => page.locator("video").evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio/motion-lab/");
  await expect(page.getByRole("button", { name: "Play the clip of Motion Lab" })).toBeVisible();
  await page.waitForTimeout(1000);
  expect(films).toEqual([]);
  await expect(page.getByAltText("Still from Motion Lab")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(runs).toBe(true);
  expect(errors).toEqual([]);
  expect(cspViolations).toEqual([]);
});
