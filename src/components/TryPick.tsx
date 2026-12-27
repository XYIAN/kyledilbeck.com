"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { reveal } from "@/lib/reveal";

/** Questions to pick from, and the answer to the one that is picked. */
export function TryPick<Item extends { id: string; ask: string }>({ legend, items, children }: { legend: string; items: readonly Item[]; children: (picked: Item) => ReactNode }) {
  const [picked, setPicked] = useState(items[0]);
  const answer = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);

  // On a phone the answer can be below the fold.
  useEffect(() => {
    if (pressed.current) reveal(answer.current, pressed.current);
  }, [picked]);

  return (
    <div className="stack-4">
      <fieldset className="try stack-2">
        <legend className="strong">{legend}</legend>
        {items.map((item) => (
          <label key={item.id} className="try-ask">
            <input
              type="radio"
              name="try"
              checked={item === picked}
              onChange={(e) => {
                // Safari does not focus a radio on click, and then the arrow keys would step to the next tool.
                e.currentTarget.focus({ preventScroll: true });
                pressed.current = e.currentTarget.closest("label");
                setPicked(item);
              }}
            />
            {item.ask}
          </label>
        ))}
      </fieldset>
      <div ref={answer} className="try-answer" aria-live="polite">
        {/* A new key makes a new element, so the answer slides in on every pick. */}
        <div key={picked.id} className="try-reply stack-2">
          {children(picked)}
        </div>
      </div>
      <p className="small quiet">This is a demo inside the page. Nothing is sent anywhere.</p>
    </div>
  );
}
