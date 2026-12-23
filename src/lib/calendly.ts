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

/** A colour token of the active theme, as written in src/styles/themes (for example "#ffc576"). */
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Calendly takes its colours as address parameters: hex without the "#". */
function themedUrl(kind: "popup" | "inline"): string {
  const hex = (part: string) => token(`--scheduler-${kind}-${part}`).replace("#", "");
  const colours = `background_color=${hex("bg")}&text_color=${hex("text")}&primary_color=${hex("primary")}`;
  return `${site.booking.url}?${kind === "inline" ? `${site.booking.inlineOptions}&` : ""}${colours}`;
}

let loading: Promise<void> | null = null;

/** How long a click waits for Calendly's script before opening calendly.com instead. */
export const CLICK_TIMEOUT_MS = 3000;

/** True when the visitor asked to save data (Save-Data / data saver): load nothing until a click. */
export function saveData(): boolean {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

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

/**
 * Opens Calendly's popup scheduler. If the script fails or takes longer than CLICK_TIMEOUT_MS
 * (for example a hanging connection to assets.calendly.com), opens the Calendly page instead.
 */
export async function openBooking(): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Calendly took too long")), CLICK_TIMEOUT_MS);
  });
  try {
    await Promise.race([loadCalendly(), timeout]);
    if (!window.Calendly) throw new Error("Calendly unavailable");
    window.Calendly.initPopupWidget({ url: themedUrl("popup") });
  } catch {
    window.location.assign(site.booking.url);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The same badge the WordPress site shows: same text, colours and popup theme. Calendly inserts it
 * as the first element of <body>, which would make it the first Tab stop, ahead of the skip link;
 * it is moved to the end of <body>, where the plain link it replaces was. Calendly's badge is a
 * role="button" element with tabindex 0 that opens the popup on Enter or Space.
 */
export function showBadge(): HTMLElement | null {
  if (!window.Calendly || document.querySelector(".calendly-badge-widget")) return null;
  window.Calendly.initBadgeWidget({
    url: themedUrl("popup"),
    text: "Book a Call",
    color: token("--primary"),
    textColor: token("--primary-text"),
    branding: false,
  });
  const widget = document.querySelector<HTMLElement>(".calendly-badge-widget");
  if (widget) document.body.appendChild(widget);
  return widget?.querySelector<HTMLElement>(".calendly-badge-content") ?? null;
}

/**
 * Puts Calendly's inline scheduler into `parent` (initInlineWidget), which appends its spinner and
 * frame. `parent` must be an element React renders empty, so nothing React owns is touched.
 */
export async function showInline(parent: HTMLElement): Promise<void> {
  await loadCalendly();
  if (!window.Calendly?.initInlineWidget) throw new Error("Calendly unavailable");
  window.Calendly.initInlineWidget({ url: themedUrl("inline"), parentElement: parent });
}
