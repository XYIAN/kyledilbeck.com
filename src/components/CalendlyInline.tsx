"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { showInline } from "@/lib/calendly";

/**
 * Calendly's scheduler, embedded on the page as on the WordPress Booking page. Nothing is fetched
 * until the box scrolls near the viewport; until then (and without JavaScript) it shows a link.
 */
export function CalendlyInline() {
  // Calendly's own node: React renders it empty and never puts children in it.
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      showInline(el).then(
        () => setState("ready"),
        () => setState("failed"),
      );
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
      data-booking-inline="calendly"
      // Calendly sizes its frame to 100% of its node, so the box needs a fixed height (--scheduler-height, 700px as on WordPress).
      className="card scheduler flex flex-col"
    >
      {/* The fallback stays outside Calendly's node, so it survives a failure at any step. */}
      {state === "ready" ? null : (
        <p className="scheduler-note quiet" data-booking-fallback>
          {state === "failed" ? "The scheduler could not load here. " : "Loading the scheduler… "}
          <a href={site.booking.url} rel="noopener">
            Open my calendar on Calendly
          </a>
          .
        </p>
      )}
      <div ref={host} data-calendly-host className="min-h-0 flex-1" />
    </div>
  );
}
