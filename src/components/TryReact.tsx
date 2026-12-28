"use client";

import { TrySwitches } from "@/components/TrySwitches";

const books = ["Dune", "Kindred", "The Martian", "Klara and the Sun"].map((ask) => ({ id: ask, ask }));
const most = 3;

/** Put books on a pile. The page remembers one thing, the pile, and React updates every place that shows it. */
export function TryReact() {
  return (
    <TrySwitches legend="Try it: make a reading pile" items={books} most={most}>
      {(pile) => (
        <>
          <p aria-live="polite" className="strong">
            {pile.length === 0 ? "Your pile is empty." : `${pile.length} of ${most} books on your pile.`}
            {pile.length === most ? " It is full." : null}
          </p>
          {pile.length > 0 ? (
            <ul className="try-pile">
              {pile.map(({ id, ask }) => (
                <li key={id}>{ask}</li>
              ))}
            </ul>
          ) : null}
          <div className="small">
            <p className="quiet">All that the page has to remember:</p>
            <p>
              <code>pile = [{pile.map(({ ask }) => `"${ask}"`).join(", ")}]</code>
            </p>
          </div>
          <p className="small quiet">React updates the count, the list and the boxes from that one line.</p>
        </>
      )}
    </TrySwitches>
  );
}
