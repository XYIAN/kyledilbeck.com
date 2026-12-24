"use client";

import { useEffect, useRef, useState } from "react";
import type { Span } from "@/lib/timeline";

export type ToolJob = { id: string; title: string; company: string; dates: string; span: Span };
export type ToolProject = { name: string; href: string; source?: string; blurb: string };
export type ToolEntry = {
  name: string;
  jobs: readonly ToolJob[];
  example?: { text: string; company: string };
  sample?: string;
  sampleNotRun?: boolean;
  here?: string;
  projects: readonly ToolProject[];
  /** A public example project that shows the tool. */
  repo?: { name: string; href: string; blurb: string };
};
export type ToolGroup = { group: string; items: readonly ToolEntry[] };

/**
 * The one popup of the home page. Anything with `data-detail="tool:React"` opens it, wherever it is on the page, so the
 * buttons themselves need no script. Design and rules: docs/tool-popups.md. The native modal dialog makes the page
 * behind it inert and closes on Escape.
 */
export function Details({ groups, firstYear }: { groups: readonly ToolGroup[]; firstYear: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement>(null);
  // A new object on every press, so the same thing can open again. Kept after closing, so the popup does not go blank
  // on its way out.
  const [shown, setShown] = useState<{ tool: ToolEntry; group: string } | null>(null);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const button = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-detail]") : null;
      const name = button?.dataset.detail?.replace(/^tool:/, "");
      const found = groups.flatMap(({ group, items }) => items.filter((t) => t.name === name).map((tool) => ({ tool, group })))[0];
      if (!found) return;
      opener.current = button;
      setShown(found);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [groups]);

  useEffect(() => {
    if (shown && !dialog.current?.open) dialog.current?.showModal();
  }, [shown]);

  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-labelledby="tool-title"
      onClose={() => {
        // Safari does not focus a button on click, so the browser alone would not return here. After
        // a job link the focus belongs to that job instead.
        if (!dialog.current?.open && !document.activeElement?.id.startsWith("job-")) opener.current?.focus({ preventScroll: true });
      }}
      // The body fills the dialog, so a click on the dialog itself is a click outside it.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {shown ? (
        <div className="popup-body stack-6">
          <div className="popup-head">
            <div>
              <p className="eyebrow">{shown.group}</p>
              <h2 id="tool-title" className="heading">
                {shown.tool.name}
              </h2>
            </div>
            <button type="button" className="icon-btn" onClick={() => dialog.current?.close()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
              <span className="sr-only">Close</span>
            </button>
          </div>

          {shown.tool.example ? (
            <figure className="stack-2">
              <blockquote className="popup-example">{shown.tool.example.text}</blockquote>
              <figcaption className="small quiet">From my work at {shown.tool.example.company}</figcaption>
            </figure>
          ) : null}

          {shown.tool.sample ? (
            <div className="stack-2">
              <h3 className="strong">Code sample</h3>
              {/* Focusable, so the keyboard can scroll a long line into view. */}
              <pre className="popup-code" tabIndex={0} role="region" aria-label={`${shown.tool.name} code sample`}>
                <code>{shown.tool.sample}</code>
              </pre>
              <p className="small quiet">
                Written for this page, not taken from a job.
                {shown.tool.sampleNotRun ? " For illustration: the syntax is checked, but it has not been run." : null}
              </p>
            </div>
          ) : null}

          {shown.tool.jobs.length > 0 ? (
            <div className="stack-2">
              <h3 className="strong">{shown.tool.jobs.length > 1 ? "Jobs where I used it" : "Where I used it"}</h3>
              <ul className="popup-jobs">
                {shown.tool.jobs.map((job) => (
                  <li key={job.id}>
                    <a href={`#job-${job.id}`} onClick={() => dialog.current?.close()}>
                      <span className="strong">{job.company}</span>
                      <span className="small quiet">
                        {job.title} · {job.dates}
                      </span>
                      {/* The dates above say the same in words. */}
                      <svg className="job-line" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
                        <rect className="job-bar" x={job.span.from} width={job.span.width} height="1" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="job-years small quiet" aria-hidden="true">
                <span>{firstYear}</span>
                <span>Now</span>
              </p>
            </div>
          ) : null}

          {shown.tool.repo ? (
            <div className="stack-2">
              <h3 className="strong">Example project</h3>
              <p className="small quiet">{shown.tool.repo.blurb}</p>
              <p className="link-row small">
                <a href={shown.tool.repo.href} rel="noopener">
                  {shown.tool.repo.name} on GitHub
                </a>
              </p>
            </div>
          ) : null}

          {shown.tool.here || shown.tool.projects.length > 0 ? (
            <div className="stack-2">
              <h3 className="strong">Sites built with it</h3>
              <ul className="popup-sites">
                {shown.tool.here ? (
                  <li>
                    <p className="strong">This site</p>
                    <p className="small quiet">{shown.tool.here}</p>
                  </li>
                ) : null}
                {shown.tool.projects.map((project) => (
                  <li key={project.name}>
                    <p className="strong">{project.name}</p>
                    <p className="small quiet">{project.blurb}</p>
                    <p className="link-row small">
                      <a href={project.href} rel="noopener">
                        Open<span className="sr-only"> {project.name}</span>
                      </a>
                      {project.source ? (
                        <a href={project.source} rel="noopener">
                          Code<span className="sr-only"> of {project.name}</span> on GitHub
                        </a>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
