"use client";

import type { MouseEvent } from "react";
import { site } from "@/content/site";

const WIDGET_CSS = "https://assets.calendly.com/assets/external/widget.css";
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";

declare global {
  interface Window {
    Calendly?: { initPopupWidget(options: { url: string }): void };
  }
}

let loading: Promise<void> | null = null;

// Calendly's script and stylesheet are fetched on the first click, not on page load.
function loadCalendly(): Promise<void> {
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
      reject(new Error("Calendly failed to load"));
    };
    document.head.appendChild(js);
  });
  return loading;
}

/**
 * "Book a Call" control. It is a plain link to the Calendly page, so it works without
 * JavaScript; with JavaScript it opens Calendly's popup on the current page instead.
 */
export function BookCall({ floating = false, primary = true }: { floating?: boolean; primary?: boolean }) {
  async function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {
      await loadCalendly();
      if (!window.Calendly) throw new Error("Calendly unavailable");
      window.Calendly.initPopupWidget({ url: site.bookingUrl });
    } catch {
      window.location.assign(site.bookingUrl);
    }
  }

  const classes = ["btn", primary ? "btn-primary" : "", floating ? "fixed bottom-5 right-5 z-20 shadow-lg" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <a href={site.bookingUrl} onClick={onClick} className={classes} data-booking="calendly" rel="noopener">
      Book a Call
    </a>
  );
}
