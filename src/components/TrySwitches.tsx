"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { reveal } from "@/lib/reveal";

/** Switches to turn on and off, at most `most` at a time, and what they do. `children` gets those that are on, oldest first. */
export function TrySwitches<Item extends { id: string; ask: string }>({ legend, items, most = items.length, children }: { legend: string; items: readonly Item[]; most?: number; children: (on: readonly Item[]) => ReactNode }) {
  const [on, setOn] = useState<readonly Item[]>([]);
  const answer = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);
  const full = (item: Item) => on.length >= most && !on.includes(item);

  // On a phone the answer can be below the fold.
  useEffect(() => {
    if (pressed.current) reveal(answer.current, pressed.current);
  }, [on]);

  return (
    <div className="stack-4">
      <fieldset className="try stack-2">
        <legend className="strong">{legend}</legend>
        <div className="try-switches">
          {items.map((item) => (
            <label key={item.id} className="try-ask">
              <input
                type="checkbox"
                checked={on.includes(item)}
                // Not `disabled`: it could not take the focus, and then an arrow key would step to the next tool.
                aria-disabled={full(item) || undefined}
                // As in TryPick.tsx: Safari does not focus it on click.
                onClick={(e) => e.currentTarget.focus({ preventScroll: true })}
                onChange={(e) => {
                  if (full(item)) return;
                  pressed.current = e.currentTarget.closest("label");
                  setOn(e.currentTarget.checked ? [...on, item] : on.filter((o) => o !== item));
                }}
              />
              {item.ask}
            </label>
          ))}
        </div>
      </fieldset>
      <div ref={answer} className="try-answer stack-4">
        {children(on)}
      </div>
    </div>
  );
}
