"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Carousel } from "@/components/Carousel";
import { Clip } from "@/components/Clip";
import { type Way, WalkButton } from "@/components/WalkButton";
import { WorkArt } from "@/components/WorkArt";
import type { Project } from "@/content/projects";
import { motionOn } from "@/lib/motion";

const cardOf = (name: string) => [...document.querySelectorAll<HTMLElement>("[data-project]")].find((c) => c.dataset.project === name);
/** The projects whose cards show now, in their order. */
const showing = () => [...document.querySelectorAll<HTMLElement>("[data-project]")].filter((c) => c.checkVisibility()).map((c) => c.dataset.project!);

/**
 * The project behind a card. Any element with `data-project="<name>"` opens it, so the cards need no script and stay links.
 * A native modal dialog, like the tool popups. Design: docs/card-dialog.md.
 */
export function ProjectDialog({ projects }: { projects: readonly Project[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** The project on show and the list it is in. Kept after closing, so the dialog does not go blank on its way out. */
  const [shown, setShown] = useState<{ name: string; pressed: string; list: readonly string[]; opened: number } | null>(null);
  const project = projects.find((p) => p.name === shown?.name);
  const index = shown ? shown.list.indexOf(shown.name) : -1;
  const near = { previous: shown?.list[index - 1], next: shown?.list[index + 1] };

  useEffect(() => {
    // An entry from before a reload: there is no dialog for it now.
    if (history.state?.project) history.replaceState({ ...history.state, project: undefined }, "");
    const click = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const card = target?.closest<HTMLElement>("[data-project]");
      const name = card?.dataset.project;
      // The clip's button is its own.
      if (!card || !name || target?.closest("button") || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        // With a key held down the link does what links do. On the back of the card there is none, so it is passed on.
        if (!target?.closest("a")) card.querySelector(".card-link")?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey }));
        return;
      }
      e.preventDefault();
      setShown((before) => ({ name, pressed: name, list: showing(), opened: (before?.opened ?? 0) + 1 }));
    };
    // Back closes it.
    const moved = () => {
      if (!history.state?.project) dialog.current?.close();
    };
    // Before React and Next.js, whose links would leave the page.
    document.addEventListener("click", click, { capture: true });
    addEventListener("popstate", moved);
    return () => {
      document.removeEventListener("click", click, { capture: true });
      removeEventListener("popstate", moved);
    };
  }, []);

  useEffect(() => {
    const box = dialog.current;
    if (!shown || !box || box.open) return;
    const from = cardOf(shown.name)?.getBoundingClientRect();
    box.showModal();
    history.pushState({ ...history.state, project: shown.name }, "");
    if (!from || !motionOn()) return;
    // The card grows into the dialog.
    const to = box.getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    box.animate([{ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  }, [shown]);

  const close = () => dialog.current?.close();
  const step = (way: Way) => {
    const name = near[way];
    if (!name) return;
    setShown((before) => before && { ...before, name });
    dialog.current?.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <dialog
      ref={dialog}
      className="popup project"
      aria-labelledby="project-title"
      onClose={() => {
        if (history.state?.project) history.back();
        // To the card that was pressed, also after Next: the page is still where that card is, and must not move.
        if (shown) cardOf(shown.pressed)?.querySelector<HTMLElement>(".card-link")?.focus({ preventScroll: true });
      }}
      // The body fills the dialog, so a click on the dialog itself is a click outside it.
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {project && shown ? (
        <>
          <div className="popup-body stack-6">
            <div className="popup-head">
              <div>
                <p className="eyebrow">{project.kind}</p>
                <h2 id="project-title" className="heading">
                  {project.name}
                </h2>
              </div>
              <button type="button" className="icon-btn" onClick={close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
                <span className="sr-only">Close</span>
              </button>
            </div>
            {/* A new key, so the next project starts at its first picture. */}
            <Carousel key={`${shown.opened}:${project.name}`} label={`Pictures of ${project.name}`}>
              {"clip" in project.picture ? (
                <Clip file={project.picture.clip} name={project.name} first={false} wide />
              ) : "image" in project.picture ? (
                <Image src={project.picture.image} alt={`Home page of ${project.name}`} width={960} height={600} sizes="(min-width: 60rem) 56rem, 100vw" />
              ) : (
                <WorkArt art={project.picture.art} />
              )}
              {project.pictures?.map((p) => <Image key={p.file} src={`/images/projects/${p.file}`} alt={p.alt} width={960} height={540} sizes="(min-width: 60rem) 56rem, 100vw" />)}
            </Carousel>
            <div className="stack-4 measure">
              <p className="lead">{project.blurb}</p>
              {[...new Set([project.back, ...(project.page?.about ?? [])])].map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
            {project.page ? (
              <ul className="stack-4 measure">
                {project.page.shows.map((s) => (
                  <li key={s.name}>
                    <h3 className="strong">{s.name}</h3>
                    <p className="small quiet">{s.text}</p>
                  </li>
                ))}
              </ul>
            ) : null}
            {project.href ? null : <p className="small quiet">{project.page?.live ? "Live, try it on its page" : "Private build, shown on request"}</p>}
            <p className="link-row">
              {project.page ? <Link href={`/portfolio/${project.page.slug}/`}>Its own page</Link> : null}
              {project.href ? (
                <a href={project.href} rel="noopener">
                  {project.category === "client" ? "Open the site" : "See it on GitHub"}
                </a>
              ) : null}
              {project.href && project.source ? (
                <a href={project.source} rel="noopener">
                  Code on GitHub
                </a>
              ) : null}
            </p>
          </div>
          <div className="walk">
            <p role="status" className="small quiet walk-place">
              <span className="sr-only">{project.name}, </span>
              Project {index + 1} of {shown.list.length}
            </p>
            <div className="walk-row">
              <WalkButton way="previous" to={near.previous} step={step} />
              <WalkButton way="next" to={near.next} step={step} />
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
