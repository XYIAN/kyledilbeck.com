"use client";

import { useEffect } from "react";

/** The link of the page you are on goes to its top. Next.js does nothing there. Design: docs/top-of-page.md. */
export function TopOfPage() {
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link || link.target || link.hash || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.origin === location.origin && link.pathname === location.pathname) scrollTo({ top: 0, behavior: "instant" });
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
