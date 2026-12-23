"use client";

import type { MouseEvent } from "react";
import { site } from "@/content/site";
import { loadCalendly, openBooking, saveData } from "@/lib/calendly";

/**
 * "Book a Call" control. It is a plain link to the Calendly page, so it works without
 * JavaScript; with JavaScript it opens Calendly's popup on the current page instead.
 * Calendly's script starts loading when the pointer or focus reaches the link (not with Save-Data).
 */
export function BookCall({ floating = false, primary = true }: { floating?: boolean; primary?: boolean }) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void openBooking();
  }

  // Start fetching Calendly on clear intent (hover or keyboard focus), but never for visitors who
  // asked to save data: for them nothing loads before a click.
  const warm = () => {
    if (!saveData()) void loadCalendly().catch(() => {});
  };
  const classes = ["btn", primary ? "btn-primary" : "", floating ? "booking-badge fixed bottom-5 right-5 z-20 shadow-lg" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={site.booking.url}
      onClick={onClick}
      onPointerEnter={warm}
      onFocus={warm}
      className={classes}
      data-booking="calendly"
      rel="noopener"
    >
      Book a Call
    </a>
  );
}
