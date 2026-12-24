"use client";

import { useEffect } from "react";
import { motionOn } from "@/lib/motion";

/** Tells the card under a mouse where the mouse is; the stylesheet puts a soft light there and leans the card (base/_motion.scss). */
export function PointerLight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const move = (e: PointerEvent) => {
      if (!motionOn()) return;
      const card = e.target instanceof Element ? e.target.closest<HTMLElement>(".card-lift") : null;
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--light-x", `${e.clientX - box.left}px`);
      card.style.setProperty("--light-y", `${e.clientY - box.top}px`);
      // From -1 at one edge to 1 at the other.
      card.style.setProperty("--lean-x", String(((e.clientX - box.left) / box.width) * 2 - 1));
      card.style.setProperty("--lean-y", String(((e.clientY - box.top) / box.height) * 2 - 1));
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
