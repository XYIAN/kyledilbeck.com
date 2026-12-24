"use client";

import { toggleTheme } from "@/lib/theme";

const icon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/**
 * Top-bar button that switches between dark and light. Both icons and names are in the HTML and the
 * stylesheet shows the one for the active theme, so the button is right from the first paint. The
 * name says what a click does.
 */
export function ThemeToggle() {
  return (
    <button type="button" className="icon-btn" onClick={toggleTheme}>
      <span className="when-dark">
        <svg {...icon}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        <span className="sr-only">Switch to light theme</span>
      </span>
      <span className="when-light">
        <svg {...icon}>
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        </svg>
        <span className="sr-only">Switch to dark theme</span>
      </span>
    </button>
  );
}
