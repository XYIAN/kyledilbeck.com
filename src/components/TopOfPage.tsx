"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const toTop = () => scrollTo({ top: 0, behavior: "instant" });

/**
 * A link shows the top of the page it opens. Next.js leaves the page where it is when the start of the new one is already on
 * the screen. Back and Forward stay the browser's: they return to where the visitor was. Design: docs/top-of-page.md.
 */
export function TopOfPage() {
  const pathname = usePathname();
  const last = useRef(pathname);
  /** The page that Back or Forward went to. */
  const travelled = useRef<string | null>(null);

  useEffect(() => {
    const travel = () => {
      travelled.current = location.pathname;
    };
    // The link of the page you are on: the path stays the same, so nothing below hears of it.
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link || link.target || link.hash || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.origin === location.origin && link.pathname === location.pathname) toTop();
    };
    addEventListener("popstate", travel);
    document.addEventListener("click", click);
    return () => {
      removeEventListener("popstate", travel);
      document.removeEventListener("click", click);
    };
  }, []);

  useLayoutEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    const back = travelled.current === location.pathname;
    travelled.current = null;
    if (!back && !location.hash) toTop();
  }, [pathname]);

  return null;
}
