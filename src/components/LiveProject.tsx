"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { LiveApp } from "@/content/projects";

/** The app itself in the place of its clip, after a press. Nothing is asked from its address before. Design: docs/live-projects.md. */
export function LiveProject({ name, live, children }: { name: string; live: LiveApp; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const region = useRef<HTMLElement>(null);

  // The button that was pressed is gone: the focus goes to what came in its place.
  useEffect(() => {
    if (open) region.current?.focus();
  }, [open]);

  return (
    <div className="stack-4">
      {open ? (
        <section ref={region} tabIndex={-1} aria-label={live.title} className="live">
          <a href="#after-live" className="skip-link">
            Skip the app
          </a>
          <iframe
            className="live-frame"
            src={live.url}
            title={live.title}
            height={live.height}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer"
          />
        </section>
      ) : (
        children
      )}
      <div id="after-live" tabIndex={-1} className="row row-tight">
        {open ? null : (
          <button type="button" className="btn btn-primary live-try" onClick={() => setOpen(true)}>
            Try it here
          </button>
        )}
        <a href={live.url} target="_blank" rel="noopener" className="btn">
          Open full screen<span className="sr-only"> ({name}, in a new tab)</span>
        </a>
      </div>
      <p className="small quiet">The app comes from its own address, {new URL(live.url).host}.</p>
    </div>
  );
}
