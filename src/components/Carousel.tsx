"use client";

import { Children, type ReactNode, useRef, useState } from "react";
import { motionOn } from "@/lib/motion";

/**
 * Pictures side by side: a finger swipes the row itself, a mouse has two buttons, the keyboard the arrow keys. With one
 * picture it is only that picture. Design: docs/card-dialog.md.
 */
export function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const slides = Children.toArray(children);
  const many = slides.length > 1;

  const go = (to: number) => {
    if (to < 0 || to >= slides.length) return;
    row.current?.scrollTo({ left: to * row.current.clientWidth, behavior: motionOn() ? "smooth" : "instant" });
  };
  const button = (to: number, name: string, path: string) => (
    // Not `disabled` at the ends: that would drop the focus.
    <button type="button" className="icon-btn" aria-disabled={to < 0 || to >= slides.length || undefined} onClick={() => go(to)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
      <span className="sr-only">{name}</span>
    </button>
  );

  return (
    <div role="region" aria-label={label} className="carousel">
      <ul
        ref={row}
        className="slides"
        // What scrolls must be within reach of the keyboard.
        tabIndex={many ? 0 : undefined}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onKeyDown={(e) => {
          const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (!way || !many || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          go(at + way);
        }}
      >
        {slides.map((slide, i) => (
          <li key={i} className="slide">
            {slide}
          </li>
        ))}
      </ul>
      {many ? (
        <div className="slides-row">
          {button(at - 1, "Previous picture", "M15 5l-7 7 7 7")}
          <p role="status" className="small quiet">
            Picture {at + 1} of {slides.length}
          </p>
          {button(at + 1, "Next picture", "M9 5l7 7-7 7")}
        </div>
      ) : null}
    </div>
  );
}
