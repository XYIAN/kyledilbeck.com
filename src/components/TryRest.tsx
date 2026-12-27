"use client";

import { useEffect, useRef, useState } from "react";
import { type DemoRequest, requests } from "@/content/rest-demo";
import { reveal } from "@/lib/reveal";

/** Ask a small library something and see the answer. Everything is in rest-demo.ts; nothing leaves the page. */
export function TryRest() {
  const [picked, setPicked] = useState<DemoRequest>(requests[0]);
  const answer = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);

  // On a phone the answer can be below the fold.
  useEffect(() => {
    if (pressed.current) reveal(answer.current, pressed.current);
  }, [picked]);

  return (
    <div className="stack-4">
      <fieldset className="try stack-2">
        <legend className="strong">Try it: ask a small library</legend>
        {requests.map((r) => (
          <label key={r.id} className="try-ask">
            <input type="radio" name="try-rest" checked={r === picked} onChange={(e) => {
                // Safari does not focus a radio on click, and then the arrow keys would step to the next tool.
                e.currentTarget.focus({ preventScroll: true });
                pressed.current = e.currentTarget.closest("label");
                setPicked(r);
              }} />
            {r.ask}
          </label>
        ))}
      </fieldset>
      <div ref={answer} className="try-answer" aria-live="polite">
        {/* A new key makes a new element, so the answer slides in on every pick. */}
        <div key={picked.id} className="try-reply stack-2">
          <p className="small quiet">
            What the computer sends: <code className="try-line">{picked.request}</code>
          </p>
          <p className="try-says">
            <span className="try-status">{picked.status}</span> <span className="strong">{picked.says}</span>
          </p>
          {picked.book ? (
            <p>
              {picked.book.title} <span className="quiet">by {picked.book.author}, {picked.book.year}</span>
            </p>
          ) : null}
          <p className="small quiet">{picked.means}</p>
        </div>
      </div>
      <p className="small quiet">This is a demo inside the page. Nothing is sent anywhere.</p>
    </div>
  );
}
