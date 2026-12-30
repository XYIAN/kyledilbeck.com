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
/** For this page only, where the browser blocks storage. */
let chosen: Choice | null = null;

/**
 * Only on the live address, so a test copy or a local build never counts, and not for visitors who asked not to be
 * tracked (Global Privacy Control) or to save data. Where this is false nobody is asked either.
 */
export function canCount(): boolean {
  if (location.hostname !== new URL(site.url).hostname) return false;
  return !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl && !saveData();
}

export function choice(): Choice | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "yes" || stored === "no") return stored;
  } catch {
    // Storage is blocked (private window).
  }
  return chosen;
}

export function choose(yes: boolean): void {
  chosen = yes ? "yes" : "no";
  try {
    localStorage.setItem(STORAGE_KEY, chosen);
  } catch {
    // The choice lasts for this page only.
  }
  // Google's own switch: its script stops sending while this is true.
  (window as unknown as Record<string, unknown>)[`ga-disable-${site.analyticsId}`] = !yes;
  if (yes) startAnalytics();
  else forget();
}

/** Deletes Google's cookies. It sets them for the whole domain. */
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
export function startAnalytics(): void {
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
