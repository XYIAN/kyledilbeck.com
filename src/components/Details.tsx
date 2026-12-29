"use client";

import { type ComponentType, type TouchEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { Examples } from "@/components/Examples";
import { ServiceIcon } from "@/components/ServiceIcon";
import { TryCss, TryTailwind } from "@/components/TryCss";
import { TryActions, TryAnalytics, TryDocker, TryTerraform } from "@/components/TryOutcome";
import { TryKubernetes } from "@/components/TryKubernetes";
import { TryMongo } from "@/components/TryMongo";
import { TryReact } from "@/components/TryReact";
import { TryRest } from "@/components/TryRest";
import { TrySpeed } from "@/components/TrySpeed";
import { TrySql } from "@/components/TrySql";
import { type ServiceId, site } from "@/content/site";
import type { TryIt } from "@/content/tools";
import type { Span } from "@/lib/timeline";
import { around, type Stop, swipe, timelineStops } from "@/lib/walk";

export type ToolJob = { id: string; title: string; company: string; dates: string; span: Span; did?: string };
export type ToolProject = { name: string; href: string; source?: string; blurb: string };
export type ToolEntry = {
  name: string;
  jobs: readonly ToolJob[];
  example?: { text: string; company: string };
  sample?: string;
  sampleNotRun?: boolean;
  plain?: { what: string; mine: string };
  tryIt?: TryIt;
  examples?: readonly { say: string; code: string; notRun?: boolean }[];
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

/** A job on the career line, with the labels under it. */
export type CareerJob = { id: string; company: string; span: Span; tools: readonly string[] };

/** A code sample scrolls sideways by itself, so arrow keys and swipes there are not steps. */
const OWN_SCROLL = ".popup-code";
/** Radio buttons use the arrow keys themselves. Switches do not, but a step there would throw away what was built. */
const OWN_KEYS = `${OWN_SCROLL}, .try`;

type Way = "previous" | "next";
/** `came` is set by a step, for the direction of the slide. */
type Shown = { tool: ToolEntry; group: string; stop: Stop; came?: Way } | { service: ServiceEntry };

const findTool = (groups: readonly ToolGroup[], stop: Stop, came?: Way): Shown | undefined =>
  groups.flatMap(({ group, items }) => items.filter((t) => t.name === stop.tool).map((tool) => ({ tool, group, stop, came })))[0];

/**
 * The one popup of the home page. Anything with `data-detail="tool:React"` or `"service:web"` opens it, wherever it
 * is on the page, so the buttons themselves need no script. Design and rules: docs/tool-popups.md. The native modal dialog makes the page
 * behind it inert and closes on Escape.
 */
export function Details({ groups, services, career, firstYear }: { groups: readonly ToolGroup[]; services: readonly ServiceEntry[]; career: readonly CareerJob[]; firstYear: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement>(null);
  // A new object on every press, so the same thing can open again. Kept after closing, so the popup does not go blank
  // on its way out.
  const [shown, setShown] = useState<Shown | null>(null);
  // Counts the openings, so the same tool starts fresh when it is opened again.
  const [opened, setOpened] = useState(0);
  const finger = useRef<{ x: number; y: number }>(null);

  const stop = shown && "tool" in shown ? shown.stop : undefined;
  // The list the popup was opened from.
  const walk = stop && around(stop.job ? timelineStops(career) : groups.flatMap(({ items }) => items.map((t) => ({ tool: t.name }))), stop);

  const step = (way: Way) => {
    const to = walk?.[way] && findTool(groups, walk[way], way);
    if (!to) return;
    // The content is about to be replaced. A focus inside it would be lost, so it moves to the button for the same step.
    if (document.activeElement?.closest(".step")) dialog.current?.querySelector<HTMLElement>(`[data-way="${way}"]`)?.focus({ preventScroll: true });
    setShown(to);
    dialog.current?.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const button = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-detail]") : null;
      const [kind, id] = button?.dataset.detail?.split(/:(.*)/) ?? [];
      const found = kind === "service" ? services.filter((service) => service.id === id).map((service) => ({ service }))[0] : kind === "tool" ? findTool(groups, { tool: id, job: button?.dataset.job }) : undefined;
      if (!found) return;
      opener.current = button;
      setShown(found);
      setOpened((n) => n + 1);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [groups, services]);

  useEffect(() => {
    if (shown && !dialog.current?.open) dialog.current?.showModal();
  }, [shown]);

  // On the document, because a click on plain text leaves the focus outside the dialog.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const way = ({ ArrowLeft: "previous", ArrowRight: "next" } as const)[e.key];
    if (!way || e.repeat || !dialog.current?.open || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const at = e.target instanceof Element ? e.target : document.body;
    if ((at !== document.body && !dialog.current.contains(at)) || at.closest(OWN_KEYS)) return;
    step(way);
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey(e);
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);

  const close = () => dialog.current?.close();

  const touchStart = (e: TouchEvent) => {
    const own = e.target === e.currentTarget || (e.target as Element).closest(OWN_SCROLL);
    // Two fingers pinch, and on a zoomed page one finger moves the page.
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
    finger.current = e.touches.length === 1 && !own && !zoomed ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const touchEnd = (e: TouchEvent) => {
    const from = finger.current;
    finger.current = null;
    // Dragging the end of a text selection is not a swipe.
    const selection = getSelection();
    if (selection && !selection.isCollapsed && dialog.current?.contains(selection.anchorNode)) return;
    const way = from && swipe(e.changedTouches[0].clientX - from.x, e.changedTouches[0].clientY - from.y);
    if (way) step(way);
  };

  // A new key makes new elements, so the slide runs again on every step. The Close button and the row below stay.
  const slide = { key: `${opened}:${stop ? `${stop.job}:${stop.tool}` : "service"}`, className: "step", "data-came": shown && "tool" in shown ? shown.came : undefined };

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
      onTouchStart={touchStart}
      onTouchEnd={touchEnd}
      onTouchCancel={() => (finger.current = null)}
    >
      {shown ? (
        <div className="popup-body stack-6">
          <div className="popup-head">
            <div {...slide}>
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
          <div {...slide} className="step stack-6">
            {"tool" in shown ? <ToolDetail tool={shown.tool} firstYear={firstYear} close={close} /> : <ServiceDetail service={shown.service} close={close} />}
          </div>
        </div>
      ) : null}
      {stop && walk ? <Walk stop={stop} walk={walk} career={career} step={step} /> : null}
    </dialog>
  );
}

/** The row at the bottom: previous, where you are, next. */
function Walk({ stop, walk, career, step }: { stop: Stop; walk: ReturnType<typeof around>; career: readonly CareerJob[]; step: (way: Way) => void }) {
  const job = career.find((j) => j.id === stop.job);
  const button = (way: Way) => {
    const to = walk[way];
    const toJob = to?.job !== stop.job && career.find((j) => j.id === to?.job);
    return (
      // Not `disabled` at the ends: that would drop the focus.
      <button type="button" className="walk-btn" data-way={way} aria-disabled={!to || undefined} onClick={() => step(way)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={way === "next" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
        </svg>
        <span className="walk-to">
          <span className="small quiet walk-way">
            {way === "next" ? "Next" : "Previous"}
            {toJob ? ` at ${toJob.company}` : null}
            <span className="sr-only">: </span>
          </span>
          <span className="strong">{to?.tool ?? (way === "next" ? "At the end" : "At the start")}</span>
        </span>
      </button>
    );
  };
  return (
    <div className="walk">
      {/* The dates in the popup say the same in words. */}
      {job ? (
        <svg className="job-line walk-line" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
          <rect className="walk-bar" x={job.span.from} width={job.span.width} height="1" />
        </svg>
      ) : null}
      <p role="status" className="small quiet walk-place">
        <span className="sr-only">{stop.tool}, </span>
        {job ? `${job.company} · ` : "Tool "}
        {walk.position} of {walk.total}
      </p>
      <div className="walk-row">
        {button("previous")}
        {button("next")}
      </div>
    </div>
  );
}

const tries: Record<TryIt, ComponentType> = { rest: TryRest, sql: TrySql, css: TryCss, tailwind: TryTailwind, react: TryReact, mongo: TryMongo, actions: TryActions, docker: TryDocker, terraform: TryTerraform, kubernetes: TryKubernetes, ga4: TryAnalytics, speed: TrySpeed };

function ToolDetail({ tool, firstYear, close }: { tool: ToolEntry; firstYear: number; close: () => void }) {
  const Try = tool.tryIt && tries[tool.tryIt];
  return (
    <>
      {tool.plain ? (
        <div className="plain stack-4">
          <p>{tool.plain.what}</p>
          <p>{tool.plain.mine}</p>
        </div>
      ) : null}

      {Try ? <Try /> : null}
      {tool.examples ? <Examples items={tool.examples} /> : null}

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
                </a>
                {job.did ? <p className="small job-did">{job.did}</p> : null}
                {/* The dates above say the same in words. */}
                <svg className="job-line" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
                  <rect className="job-bar" x={job.span.from} width={job.span.width} height="1" />
                </svg>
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
