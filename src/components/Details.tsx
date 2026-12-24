"use client";

import { useEffect, useRef, useState } from "react";
import { ServiceIcon } from "@/components/ServiceIcon";
import { type ServiceId, site } from "@/content/site";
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
export type ServiceEntry = {
  id: ServiceId;
  name: string;
  blurb: string;
  say?: string;
  examples: readonly { text: string; job: string; title: string; company: string }[];
  projects: readonly ToolProject[];
  repo?: ToolEntry["repo"];
};
export type ToolGroup = { group: string; items: readonly ToolEntry[] };

type Shown = { tool: ToolEntry; group: string } | { service: ServiceEntry };

/**
 * The one popup of the home page. Anything with `data-detail="tool:React"` or `"service:web"` opens it, wherever it
 * is on the page, so the buttons themselves need no script. Design and rules: docs/tool-popups.md. The native modal dialog makes the page
 * behind it inert and closes on Escape.
 */
export function Details({ groups, services, firstYear }: { groups: readonly ToolGroup[]; services: readonly ServiceEntry[]; firstYear: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement>(null);
  // A new object on every press, so the same thing can open again. Kept after closing, so the popup does not go blank
  // on its way out.
  const [shown, setShown] = useState<Shown | null>(null);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const button = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-detail]") : null;
      const [kind, id] = button?.dataset.detail?.split(/:(.*)/) ?? [];
      const found: Shown | undefined =
        kind === "service"
          ? services.filter((service) => service.id === id).map((service) => ({ service }))[0]
          : groups.flatMap(({ group, items }) => items.filter((t) => t.name === id).map((tool) => ({ tool, group })))[0];
      if (!found) return;
      opener.current = button;
      setShown(found);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [groups, services]);

  useEffect(() => {
    if (shown && !dialog.current?.open) dialog.current?.showModal();
  }, [shown]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-labelledby="detail-title"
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
              <p className="eyebrow">{"tool" in shown ? shown.group : "What I do"}</p>
              <h2 id="detail-title" className="heading">
                {"tool" in shown ? shown.tool.name : shown.service.name}
              </h2>
            </div>
            <button type="button" className="icon-btn" onClick={close}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
              <span className="sr-only">Close</span>
            </button>
          </div>
          {"tool" in shown ? <ToolDetail tool={shown.tool} firstYear={firstYear} close={close} /> : <ServiceDetail service={shown.service} close={close} />}
        </div>
      ) : null}
    </dialog>
  );
}

function ToolDetail({ tool, firstYear, close }: { tool: ToolEntry; firstYear: number; close: () => void }) {
  return (
    <>
      {tool.example ? (
        <figure className="stack-2">
          <blockquote className="popup-example">{tool.example.text}</blockquote>
          <figcaption className="small quiet">From my work at {tool.example.company}</figcaption>
        </figure>
      ) : null}

      {tool.sample ? (
        <div className="stack-2">
          <h3 className="strong">Code sample</h3>
          {/* Focusable, so the keyboard can scroll a long line into view. */}
          <pre className="popup-code" tabIndex={0} role="region" aria-label={`${tool.name} code sample`}>
            <code>{tool.sample}</code>
          </pre>
          <p className="small quiet">
            Written for this page, not taken from a job.
            {tool.sampleNotRun ? " For illustration: the syntax is checked, but it has not been run." : null}
          </p>
        </div>
      ) : null}

      {tool.jobs.length > 0 ? (
        <div className="stack-2">
          <h3 className="strong">{tool.jobs.length > 1 ? "Jobs where I used it" : "Where I used it"}</h3>
          <ul className="popup-jobs">
            {tool.jobs.map((job) => (
              <li key={job.id}>
                <a href={`#job-${job.id}`} onClick={close}>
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

      <Repo repo={tool.repo} />
      <Sites here={tool.here} projects={tool.projects} title="Sites built with it" />
    </>
  );
}

/** How a "What I do" card shows up in real jobs. The words come from src/content/service-details.ts. */
function ServiceDetail({ service, close }: { service: ServiceEntry; close: () => void }) {
  return (
    <>
      <div className="service-intro">
        <ServiceIcon id={service.id} />
        <p>{service.blurb}</p>
      </div>
      <p className="lead">{service.say}</p>
      <div className="stack-4">
        <h3 className="strong">From my work</h3>
        {service.examples.map((e) => (
          <figure key={e.text} className="stack-2">
            <blockquote className="popup-example">{e.text}</blockquote>
            <figcaption className="small quiet">
              <a href={`#job-${e.job}`} onClick={close} className="tap-link">
                {e.company}
              </a>
              {` · ${e.title}`}
            </figcaption>
          </figure>
        ))}
      </div>
      <Sites projects={service.projects} title="See it" />
      <Repo repo={service.repo} />
    </>
  );
}

function Repo({ repo }: { repo?: ToolEntry["repo"] }) {
  if (!repo) return null;
  return (
    <div className="stack-2">
      <h3 className="strong">Example project</h3>
      <p className="small quiet">{repo.blurb}</p>
      <p className="link-row small">
        <a href={repo.href} rel="noopener">
          {repo.name} on GitHub
        </a>
      </p>
    </div>
  );
}

function Sites({ here, projects, title }: { here?: string; projects: readonly ToolProject[]; title: string }) {
  if (!here && projects.length === 0) return null;
  return (
    <div className="stack-2">
      <h3 className="strong">{title}</h3>
      <ul className="popup-sites">
        {here ? (
          <li>
            <p className="strong">This site</p>
            <p className="small quiet">{here}</p>
            <p className="link-row small">
              <a href={site.codeUrl} rel="noopener">
                Code on GitHub<span className="sr-only"> for this site</span>
              </a>
            </p>
          </li>
        ) : null}
        {projects.map((project) => (
          <li key={project.name}>
            <p className="strong">{project.name}</p>
            <p className="small quiet">{project.blurb}</p>
            <p className="link-row small">
              <a href={project.href} rel="noopener">
                Open<span className="sr-only"> {project.name}</span>
              </a>
              {project.source ? (
                <a href={project.source} rel="noopener">
                  Code on GitHub<span className="sr-only"> for {project.name}</span>
                </a>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
