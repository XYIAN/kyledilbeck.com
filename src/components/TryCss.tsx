"use client";

import { TrySwitches } from "@/components/TrySwitches";

/**
 * Each switch is one line of CSS, or the Tailwind names for about the same. In _components.scss the class `css-` plus
 * the id does what the line says. The Tailwind names are put on the card as they are: the one place where this site
 * uses Tailwind for a look.
 */
const switches = [
  { id: "round", ask: "Round the corners", line: "border-radius: 1.25rem;", names: "rounded-2xl" },
  { id: "color", ask: "Give it a color", line: "background: royalblue; color: white;", names: "bg-blue-700 text-white" },
  { id: "center", ask: "Center the words", line: "text-align: center;", names: "text-center" },
  { id: "shadow", ask: "Lift it off the page", line: "box-shadow: 0 0.5rem 1.5rem gray;", names: "shadow-xl" },
] as const;

/** Turn four switches on and off and watch a card change. */
export function TryCss({ tailwind = false }) {
  return (
    <TrySwitches legend="Try it: dress up a card" items={switches}>
      {(on) => (
        <>
          <div className="css-stage">
            <div className={["css-card", ...on.map(({ id, names }) => (tailwind ? names : `css-${id}`))].join(" ")}>
              <p className="strong">The reading room</p>
              <p className="small">Open today until six.</p>
            </div>
          </div>
          {/* Not a live region: a screen reader already says that the switch is on or off. */}
          <div className="small">
            {on.length === 0 ? <p className="quiet">Nothing is on: a plain card.</p> : null}
            {on.length > 0 && tailwind ? (
              <>
                <p className="quiet">The names on the card:</p>
                <p>
                  <code>{on.map(({ names }) => names).join(" ")}</code>
                </p>
              </>
            ) : null}
            {on.length > 0 && !tailwind ? (
              <ul aria-label="The CSS that does it">
                {on.map(({ id, line }) => (
                  <li key={id}>
                    <code>{line}</code>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </>
      )}
    </TrySwitches>
  );
}

export const TryTailwind = () => <TryCss tailwind />;
