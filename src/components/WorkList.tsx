"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useState, useSyncExternalStore } from "react";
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

/** The portfolio cards with the buttons that pick which ones show. Design: docs/portfolio-plan.md. */
export function WorkList({ views, cards }: { views: readonly View[]; cards: readonly { name: string; className: string; content: ReactNode }[] }) {
  // In the HTML the page is as it opens. The address is read once the script runs.
  const asked = useSyncExternalStore(onAddress, () => new URLSearchParams(location.search).get(SHOW), () => null);
  const view = views.find((v) => v.id === asked) ?? views[0];
  /** The cards that the last press brought in. Only they move. */
  const [came, setCame] = useState<readonly number[]>([]);

  const choose = (next: View) => {
    if (next === view) return;
    setCame(next.cards.filter((i) => !view.cards.includes(i)));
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
          <button key={v.id} type="button" className={v === view ? "btn btn-primary" : "btn"} aria-pressed={v === view} onClick={() => choose(v)}>
            <span className="work-view">{v.name}</span>
            <span className="work-number">{v.cards.length}</span>
            <span className="sr-only">{v.cards.length === 1 ? "project" : "projects"}</span>
          </button>
        ))}
      </div>
      <p role="status" className="small quiet needs-script work-count">
        {view.name}: {view.cards.length} of {cards.length} projects
      </p>
      <ul className="card-grid sm:grid-cols-2">
        {cards.map((card, i) => (
          <li key={card.name} className={`${card.className}${view.cards.includes(i) ? (came.includes(i) ? " work-came" : "") : " work-held"}`}>
            {card.content}
          </li>
        ))}
      </ul>
    </>
  );
}
