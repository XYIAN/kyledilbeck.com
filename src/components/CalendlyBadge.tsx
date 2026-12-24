"use client";

import { useEffect, useState } from "react";
import { BookCall } from "@/components/BookCall";
import { loadCalendly, recolourBadge, saveData, showBadge } from "@/lib/calendly";
import { afterLoad } from "@/lib/idle";
import { onThemeChange } from "@/lib/theme";

/**
 * Floating "Book a Call" badge. The page ships a plain link in the corner; once the page has
 * loaded and the browser is idle, Calendly's own badge (initBadgeWidget, as on the WordPress
 * site) replaces it, keeping keyboard focus if the link had it. Visitors who asked to save data
 * keep the plain link and load nothing until they click.
 */
export function CalendlyBadge() {
  const [replaced, setReplaced] = useState(false);

  useEffect(() => onThemeChange(recolourBadge), []);

  useEffect(() => {
    if (saveData()) return;
    let cancelled = false;

    const start = () =>
      loadCalendly()
        .then(() => {
          if (cancelled) return;
          // If the plain link has keyboard focus, hand it to Calendly's badge so it is not lost.
          const hadFocus = document.activeElement?.matches("a.booking-badge") ?? false;
          const badge = showBadge() ?? document.querySelector<HTMLElement>(".calendly-badge-content");
          if (!badge) return;
          if (hadFocus) badge.focus();
          setReplaced(true);
        })
        .catch(() => {});
    const cancelStart = afterLoad(start);
    return () => {
      cancelled = true;
      cancelStart();
    };
  }, []);

  return replaced ? null : <BookCall floating />;
}
