// Dark and light switching. The colours live in src/styles/themes; this file only picks a theme by id.

/** The pair the top-bar button switches between. Must match the defaults in themes/_registry.scss. */
export const themePair = { dark: "blue-dark", light: "blue-light" } as const;

const STORAGE_KEY = "theme";

/**
 * Runs in <head> before anything is painted, so a remembered choice never flashes the other theme.
 * Without a choice it does nothing and the stylesheet follows the visitor's system. Its hash goes
 * into the Content Security Policy at build time (scripts/csp.mjs).
 */
export const themeScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(${JSON.stringify(Object.values(themePair))}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

/** Switches to the other mode and remembers it. The page's current color-scheme is the truth. */
export function toggleTheme(): void {
  const root = document.documentElement;
  const next = getComputedStyle(root).colorScheme === "dark" ? themePair.light : themePair.dark;
  root.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked (private window): the choice lasts for this page only.
  }
}
