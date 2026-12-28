"use client";

import { useEffect, useRef, useState } from "react";
import { reveal } from "@/lib/reveal";

/** Each switch is one line of CSS. The class of the same name in _components.scss does what the line says. */
const switches = [
  { id: "round", ask: "Round the corners", line: "border-radius: 1.25rem;" },
  { id: "color", ask: "Give it a color", line: "background: royalblue; color: white;" },
  { id: "center", ask: "Center the words", line: "text-align: center;" },
  { id: "shadow", ask: "Lift it off the page", line: "box-shadow: 0 0.5rem 1.5rem gray;" },
] as const;

type Id = (typeof switches)[number]["id"];

/** Turn four switches on and off and watch a card change. */
export function TryCss() {
  const [on, setOn] = useState<readonly Id[]>([]);
  const answer = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);

  // On a phone the card can be below the fold.
  useEffect(() => {
    if (pressed.current) reveal(answer.current, pressed.current);
  }, [on]);

  return (
    <div className="stack-4">
      <fieldset className="try stack-2">
        <legend className="strong">Try it: dress up a card</legend>
        <div className="try-switches">
          {switches.map(({ id, ask }) => (
            <label key={id} className="try-ask">
              <input
                type="checkbox"
                checked={on.includes(id)}
                // As in TryPick.tsx: Safari does not focus it on click.
                onClick={(e) => e.currentTarget.focus({ preventScroll: true })}
                onChange={(e) => {
                  pressed.current = e.currentTarget.closest("label");
                  setOn(e.currentTarget.checked ? [...on, id] : on.filter((o) => o !== id));
                }}
              />
              {ask}
            </label>
          ))}
        </div>
      </fieldset>
      <div ref={answer} className="try-answer stack-4">
        <div className="css-stage">
          <div className={["css-card", ...on.map((id) => `css-${id}`)].join(" ")}>
            <p className="strong">The reading room</p>
            <p className="small">Open today until six.</p>
          </div>
        </div>
        {/* Not a live region: a screen reader already says that the switch is on or off. */}
        <div className="small">
          {on.length ? (
            <ul aria-label="The CSS that does it">
              {switches.filter(({ id }) => on.includes(id)).map(({ id, line }) => (
                <li key={id}>
                  <code>{line}</code>
                </li>
              ))}
            </ul>
          ) : (
            <p className="quiet">Nothing is on: a plain card.</p>
          )}
        </div>
      </div>
    </div>
  );
}
