import { expect, test } from "../support/fixtures";

test("the visit is measured in the browser, and nothing is asked of GitHub", async ({ page, calendlyRequests }) => {
  void calendlyRequests;
  const github: string[] = [];
  page.on("request", (r) => void (r.url().includes("github") && github.push(r.url())));
  await page.goto("/");
  const card = page.locator("#proof .card", { hasText: "Your visit, measured just now" });
  await expect(card).toContainText(/\d+\.\d s/);
  const kb = Number((await card.innerText()).match(/with (\d+) KB/)?.[1]);
  expect(kb).toBeGreaterThan(20);
  expect(kb).toBeLessThan(2000);
  expect(github).toEqual([]);
});
