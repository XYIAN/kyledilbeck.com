import { site } from "@/content/site";

const WIDGET_CSS = "https://assets.calendly.com/assets/external/widget.css";
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";

type BadgeOptions = { url: string; text: string; color: string; textColor: string; branding: boolean };

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget(options: { url: string }): void;
      initBadgeWidget(options: BadgeOptions): void;
      initInlineWidget?(options: { url: string; parentElement: HTMLElement }): void;
    };
  }
}

let loading: Promise<void> | null = null;

/** Fetches Calendly's script and stylesheet once; never during the initial page load. */
export function loadCalendly(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = WIDGET_CSS;
    document.head.appendChild(css);

    const js = document.createElement("script");
    js.src = WIDGET_JS;
    js.async = true;
    js.onload = () => resolve();
    js.onerror = () => {
      loading = null;
      css.remove();
      js.remove();
      reject(new Error("Calendly failed to load"));
    };
    document.head.appendChild(js);
  });
  return loading;
}

/** Opens Calendly's popup scheduler, or the Calendly page itself if the script cannot load. */
export async function openBooking(): Promise<void> {
  try {
    await loadCalendly();
    if (!window.Calendly) throw new Error("Calendly unavailable");
    window.Calendly.initPopupWidget({ url: site.booking.popupUrl });
  } catch {
    window.location.assign(site.booking.url);
  }
}

/** The same badge the WordPress site shows: same text, colours and popup theme. */
export function showBadge(): boolean {
  if (!window.Calendly || document.querySelector(".calendly-badge-widget")) return false;
  window.Calendly.initBadgeWidget({
    url: site.booking.popupUrl,
    text: "Book a Call",
    color: site.booking.badgeColor,
    textColor: site.booking.badgeTextColor,
    branding: false,
  });
  return true;
}

/** Puts Calendly's inline scheduler into `parent` (initInlineWidget). */
export async function showInline(parent: HTMLElement): Promise<void> {
  await loadCalendly();
  if (!window.Calendly?.initInlineWidget) throw new Error("Calendly unavailable");
  parent.replaceChildren();
  window.Calendly.initInlineWidget({ url: site.booking.inlineUrl, parentElement: parent });
}
