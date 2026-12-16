"use client";

import { useEffect, useState } from "react";
import { BookCall } from "@/components/BookCall";
import { loadCalendly, showBadge } from "@/lib/calendly";

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };

/**
 * Floating "Book a Call" badge. The page ships a plain link in the corner; once the page has
 * loaded and the browser is idle, Calendly's own badge (initBadgeWidget, as on the WordPress
 * site) replaces it. Visitors who asked to save data keep the plain link and load nothing.
 */
export function CalendlyBadge() {
  const [replaced, setReplaced] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    let cancelled = false;

    const start = () =>
      loadCalendly()
        .then(() => {
          if (cancelled) return;
          if (showBadge() || document.querySelector(".calendly-badge-widget")) setReplaced(true);
        })
        .catch(() => {});
    const whenIdle = () => {
      const w = window as IdleWindow;
      if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 4000 });
      else window.setTimeout(start, 2000);
    };

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenIdle);
    };
  }, []);

  return replaced ? null : <BookCall floating />;
}
