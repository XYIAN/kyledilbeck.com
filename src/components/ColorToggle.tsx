"use client";

import { toggleColor } from "@/lib/theme";

/** Footer button that switches between blue and gold. As in ThemeToggle, the stylesheet shows the right label. */
export function ColorToggle() {
  return (
    <button type="button" className="chip chip-btn color-btn" onClick={toggleColor}>
      <span className="when-blue">Switch to gold</span>
      <span className="when-gold">Switch to blue</span>
    </button>
  );
}
