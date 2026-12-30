// Counts visits in Kyle's own Google Analytics property, the one the WordPress site used, and only after a yes.
// Design: docs/counting-visits.md.
import { site } from "@/content/site";
import { saveData } from "@/lib/calendly";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const STORAGE_KEY = "count-visits";
const ASK = "ask-to-count";
type Choice = "yes" | "no";
/** The choice for this page only, where the browser refuses to store it. */
let unstored: Choice | null = null;

/**
 * Only on the live address, so a test copy or a local build never counts, and not for visitors who asked not to be
 * tracked (Global Privacy Control) or to save data. Where this is false nobody is asked either.
 */
export function canCount(): boolean {
  if (location.hostname !== new URL(site.url).hostname) return false;
  return !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl && !saveData();
}

export function choice(): Choice | null {
  if (unstored) return unstored;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "yes" || stored === "no") return stored;
  } catch {
    // Storage is blocked (private window).
  }
  return null;
}

/** True if the page is about to load again. */
export function choose(answer: Choice): boolean {
  unstored = null;
  try {
    localStorage.setItem(STORAGE_KEY, answer);
  } catch {
    unstored = answer;
    try {
      // An older yes must not outlive a no.
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing was ever stored.
    }
  }
  return applyChoice();
}

/**
 * Counts after a yes, and otherwise makes sure that nothing does. Google documents its off switch only for a page where
 * its script has not started, so after a withdrawn yes the page is loaded again, without the script. True if it is.
 */
export function applyChoice(): boolean {
  if (canCount() && choice() === "yes") {
    startAnalytics();
    return false;
  }
  const started = Boolean(window.dataLayer);
  if (started) (window as unknown as Record<string, unknown>)[`ga-disable-${site.analyticsId}`] = true;
  forget();
  if (started) location.reload();
  return started;
}

/** Calls back when the choice may have changed: in another tab, or while this page was kept for the Back button. */
export function onChoice(callback: () => void): () => void {
  const stored = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) callback();
  };
  const shown = (e: PageTransitionEvent) => {
    if (e.persisted) callback();
  };
  window.addEventListener("storage", stored);
  window.addEventListener("pageshow", shown);
  return () => {
    window.removeEventListener("storage", stored);
    window.removeEventListener("pageshow", shown);
  };
}

/** Deletes Google's cookies, also those from before anyone was asked. It sets them for the whole domain. */
function forget(): void {
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (name.startsWith("_ga")) document.cookie = `${name}=; domain=.${location.hostname}; path=/; max-age=0`;
  }
}

/** The button in the footer asks again, and gets the focus back afterwards. */
export const ask = (button: HTMLElement) => window.dispatchEvent(new CustomEvent(ASK, { detail: button }));
export function onAsk(callback: (button: HTMLElement) => void): () => void {
  const listen = (e: Event) => callback((e as CustomEvent<HTMLElement>).detail);
  window.addEventListener(ASK, listen);
  return () => window.removeEventListener(ASK, listen);
}

/**
 * Nothing is shared for advertising. Google's tag counts later pages by itself, from the browser history ("enhanced
 * measurement", a setting of the property).
 */
function startAnalytics(): void {
  if (window.dataLayer) return;
  const queue: unknown[] = (window.dataLayer = []);
  // Google's tag only understands the `arguments` object, not an array.
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    queue.push(arguments);
  };
  gtag("js", new Date());
  gtag("config", site.analyticsId, { allow_google_signals: false, allow_ad_personalization_signals: false });

  const js = document.createElement("script");
  js.src = `https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}`;
  js.async = true;
  document.head.appendChild(js);
}
