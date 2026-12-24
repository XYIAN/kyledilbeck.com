// Dark and light, blue and gold. The colours live in src/styles/themes; this file only picks a theme by id.

/** A dark and a light theme per colour. Blue must match the defaults in themes/_registry.scss. */
const themes = {
  blue: { dark: "blue-dark", light: "blue-light" },
  gold: { dark: "gold-dark", light: "gold-light" },
} as const;
const ids: string[] = Object.values(themes).flatMap((pair) => Object.values(pair));

const STORAGE_KEY = "theme";

/**
 * Runs in <head> before anything is painted, so a remembered choice never flashes the other theme.
 * Without a choice it does nothing and the stylesheet follows the visitor's system. Its hash goes
 * into the Content Security Policy at build time (scripts/csp.mjs).
 */
export const themeScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(${JSON.stringify(ids)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

/** Calls back when the visible theme may have changed: by the button or by the visitor's system. */
export function onThemeChange(callback: () => void): () => void {
  const attribute = new MutationObserver(callback);
  attribute.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const system = window.matchMedia("(prefers-color-scheme: light)");
  system.addEventListener("change", callback);
  return () => {
    attribute.disconnect();
    system.removeEventListener("change", callback);
  };
}

/** The page itself is the truth: its color-scheme, and gold only if a gold theme was chosen. */
function current() {
  const root = document.documentElement;
  const mode: "dark" | "light" = getComputedStyle(root).colorScheme === "dark" ? "dark" : "light";
  const color: keyof typeof themes = root.dataset.theme === themes.gold[mode] ? "gold" : "blue";
  return { mode, color };
}

/** Dark to light and back, in the same colour. */
export function toggleTheme(): void {
  const { mode, color } = current();
  choose(themes[color][mode === "dark" ? "light" : "dark"]);
}

/** Blue to gold and back, staying dark or light. */
export function toggleColor(): void {
  const { mode, color } = current();
  choose(themes[color === "blue" ? "gold" : "blue"][mode]);
}

/** One of the four by a word, keeping the other half: "gold" stays dark or light. */
export function setTheme(word: "dark" | "light" | keyof typeof themes): void {
  const { mode, color } = current();
  choose(word === "dark" || word === "light" ? themes[color][word] : themes[word][mode]);
}

/** Shows a theme and remembers it. */
function choose(next: string): void {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked (private window): the choice lasts for this page only.
  }
}

/** The easter egg. Not remembered, so a reload is always a way out. Returns the way back. */
export function showHiddenTheme(): () => void {
  const root = document.documentElement;
  const before = root.dataset.theme;
  root.dataset.theme = "terminal";
  return () => {
    // The visitor may have picked another theme since.
    if (root.dataset.theme !== "terminal") return;
    if (before) root.dataset.theme = before;
    else delete root.dataset.theme;
  };
}
