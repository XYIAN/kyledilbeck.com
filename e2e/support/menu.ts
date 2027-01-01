import type { Locator, Page } from "@playwright/test";

/** A link of the top bar, wherever it is at this size. On a phone it opens the menu first. Design: docs/menu-button.md. */
export async function topLink(page: Page, name: string): Promise<Locator> {
  const button = page.getByRole("banner").getByRole("button", { name: "Menu", exact: true });
  if (await button.isVisible()) await button.click();
  return page.getByRole("navigation", { name: "Main" }).getByRole("link", { name });
}
