"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { showInline } from "@/lib/calendly";

/**
 * Calendly's scheduler, embedded on the page as on the WordPress Booking page. Nothing is fetched
 * until the box scrolls near the viewport; until then (and without JavaScript) it shows a link.
 */
export function CalendlyInline() {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      showInline(el).catch(() => setFailed(true));
    };
    if (!("IntersectionObserver" in window)) {
      start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={box}
      data-booking-inline="calendly"
      // Calendly sizes its frame to 100% of this box, so the box needs a fixed height (700px, as on WordPress).
      className="mt-8 h-[700px] min-w-[320px] overflow-hidden rounded-xl border border-line bg-surface"
    >
      <p className="p-5 text-muted">
        {failed ? "The scheduler could not load here. " : "Loading the scheduler… "}
        <a href={site.booking.url} rel="noopener">
          Open my calendar on Calendly
        </a>
        .
      </p>
    </div>
  );
}
