"use client";

import { useSyncExternalStore } from "react";
import { ask, canCount } from "@/lib/analytics";

const never = () => () => {};

/** Footer button that brings the question of Consent.tsx back. Not there where nothing is counted. */
export function CookieButton() {
  const shown = useSyncExternalStore(never, canCount, () => false);
  if (!shown) return null;
  return (
    <button type="button" className="chip chip-btn color-btn" onClick={(e) => ask(e.currentTarget)}>
      Cookie choice
    </button>
  );
}
