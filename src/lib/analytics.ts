import { site } from "@/content/site";
import { saveData } from "@/lib/calendly";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Counts visits in Kyle's own Google Analytics property, the one the WordPress site used. Only on the live
 * address, so a test copy or a local build never counts, and not for visitors who asked not to be tracked
 * (Global Privacy Control) or to save data. Nothing is shared for advertising. Google's tag counts later
 * pages by itself, from the browser history ("enhanced measurement", a setting of the property).
 */
export function startAnalytics(): void {
  if (location.hostname !== new URL(site.url).hostname || window.dataLayer) return;
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || saveData()) return;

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
