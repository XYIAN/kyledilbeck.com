"use client";

import { useEffect, useState } from "react";

type Result = { ms: number; kb: number };

/** How fast this visit opened, measured by the visitor's own browser. Nothing is sent anywhere. */
export function PageSpeed() {
  const [result, setResult] = useState<Result>();
  useEffect(() => {
    const measure = () => {
      const [page] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      if (!page?.loadEventEnd) return;
      const files = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter(
        (f) => new URL(f.name).origin === location.origin && f.startTime < page.loadEventEnd,
      );
      const bytes = [page, ...files].reduce((sum, f) => sum + f.transferSize, 0);
      setResult({ ms: Math.round(page.loadEventEnd), kb: Math.round(bytes / 1024) });
    };
    // The end of loading is only known after the load event itself has finished.
    const later = () => setTimeout(measure, 0);
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => window.removeEventListener("load", later);
  }, []);

  return (
    <div className="card stack-2 needs-script">
      <h3 className="strong">Your visit, measured just now</h3>
      <p className="heading">{result ? `${(result.ms / 1000).toFixed(1)} s` : "Measuring"}</p>
      <p className="small quiet">
        {result ? `From opening the site to fully loaded, with ${result.kb} KB from this server. ` : null}
        Your own browser timed it, and the result stays there.
      </p>
    </div>
  );
}
