"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { View } from "@/content/projects";

const SHOW = "show";
const readers = new Set<() => void>();
const readAgain = () => readers.forEach((read) => read());

function onAddress(callback: () => void): () => void {
  readers.add(callback);
  return () => {
    readers.delete(callback);
  };
}

/** Hears of changes from elsewhere, such as the link to this page in the header. Apart, because it may not be part of the HTML. */
function AddressWatch() {
  const address = useSearchParams();
  useEffect(readAgain, [address]);
  return null;
}

/** The portfolio cards with the buttons that pick which ones show, `step` at a time. Design: docs/portfolio-plan.md. */
export function WorkList({ views, step, cards }: { views: readonly View[]; step: number; cards: readonly { name: string; className: string; content: ReactNode }[] }) {
  // In the HTML the page is as it opens. The address is read once the script runs.
  const asked = useSyncExternalStore(onAddress, () => new URLSearchParams(location.search).get(SHOW), () => null);
  const view = views.find((v) => v.id === asked) ?? views[0];
  /** The cards that the last press brought in. Only they move. */
  const [came, setCame] = useState<readonly number[]>([]);

  /** After "Show more": how many cards that view shows. */
  const [grown, setGrown] = useState<{ id: string; to: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);
  /** The card whose title gets the focus once it is there. */
  const goTo = useRef<number | null>(null);

  const all = views.find((v) => v.id === "all") ?? view;
  // The opening view is Kyle's pick, so it shows whole. "Show more" leads from there to all cards, where the same ones come first.
  const opening = view.id === "featured";
  const shown = opening ? view.cards : view.cards.slice(0, grown?.id === view.id ? grown.to : step);
  const whole = opening ? all : view;
  const next = whole.cards.slice(0, opening ? Math.max(step, shown.length + 1) : shown.length + step);
  const left = next.length - shown.length;

  useEffect(() => {
    if (goTo.current === null) return;
    list.current?.children[goTo.current]?.querySelector("h2")?.focus();
    goTo.current = null;
  });

  const show = (next: View, cards: readonly number[]) => {
    setCame(cards.filter((i) => !shown.includes(i)));
    setGrown({ id: next.id, to: cards.length });
    if (next === view) return;
    const address = new URL(location.href);
    if (next === views[0]) address.searchParams.delete(SHOW);
    else address.searchParams.set(SHOW, next.id);
    // In place of this entry in the history, so that one press of Back still leaves the page.
    history.replaceState(null, "", address);
    readAgain();
  };

  return (
    <>
      <Suspense>
        <AddressWatch />
      </Suspense>
      <div role="group" aria-label="Show projects" className="row row-tight needs-script work-views">
        {views.map((v) => (
          <button key={v.id} type="button" className={v === view ? "btn btn-primary" : "btn"} aria-pressed={v === view} onClick={() => v !== view && show(v, v.id === "featured" ? v.cards : v.cards.slice(0, step))}>
            <span className="work-view">{v.name}</span>
            <span className="work-number">{v.cards.length}</span>
            <span className="sr-only">{v.cards.length === 1 ? "project" : "projects"}</span>
          </button>
        ))}
      </div>
      <p role="status" className="small quiet needs-script work-count">
        {view.name}: {shown.length} of {whole.cards.length} projects
      </p>
      <ul ref={list} className="card-grid work-list sm:grid-cols-2">
        {cards.map((card, i) => (
          <li key={card.name} data-project={card.name} className={`${card.className}${shown.includes(i) ? (came.includes(i) ? " work-came" : "") : " work-held"}`}>
            {card.content}
          </li>
        ))}
      </ul>
      {left > 0 ? (
        <p className="needs-script">
          <button
            type="button"
            className="btn work-more"
            onClick={() => {
              goTo.current = next.find((i) => !shown.includes(i)) ?? null;
              show(whole, next);
            }}
          >
            Show {left} more {left === 1 ? "project" : "projects"}
          </button>
        </p>
      ) : null}
    </>
  );
}
