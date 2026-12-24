"use client";

import { useEffect } from "react";

/** Tells the card under a mouse where the mouse is; the stylesheet puts a soft light there (base/_motion.scss). */
export function PointerLight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => {
      const card = e.target instanceof Element ? e.target.closest<HTMLElement>(".card-lift") : null;
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--light-x", `${e.clientX - box.left}px`);
      card.style.setProperty("--light-y", `${e.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
