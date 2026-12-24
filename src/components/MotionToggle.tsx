"use client";

import { useEffect } from "react";
import { followSystem, toggleMotion } from "@/lib/motion";

/** Footer button that stills every animation, or allows them. As in ColorToggle, the stylesheet shows the right label. */
export function MotionToggle() {
  useEffect(followSystem, []);
  return (
    <button type="button" className="chip chip-btn color-btn" onClick={toggleMotion}>
      <span className="when-moving">Stop animations</span>
      <span className="when-still">Play animations</span>
    </button>
  );
}
