"use client";

import { useSyncExternalStore } from "react";
import { ask, canCount } from "@/lib/analytics";

const FOCUS = "focus-cookie-choice";
/** Declining can load the page again. The focus then comes back here all the same. */
export function returnFocusLater(): void {
  try {
    sessionStorage.setItem(FOCUS, "1");
  } catch {
    // Storage is blocked: the page starts at the top.
  }
}
function returnFocus(button: HTMLElement | null): void {
  try {
    if (!button || !sessionStorage.getItem(FOCUS)) return;
    sessionStorage.removeItem(FOCUS);
    button.focus({ preventScroll: true }); // The browser puts the page back where it was.
  } catch {
    // As above.
  }
}

const never = () => () => {};

/** Footer button that brings the question of Consent.tsx back. Not there where nothing is counted. */
export function CookieButton() {
  const shown = useSyncExternalStore(never, canCount, () => false);
  if (!shown) return null;
  return (
    <button ref={returnFocus} type="button" className="chip chip-btn color-btn" onClick={(e) => ask(e.currentTarget)}>
      Cookie choice
    </button>
  );
}
