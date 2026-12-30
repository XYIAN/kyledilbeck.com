"use client";

import { useEffect, useReducer, useRef } from "react";
import { copiesStep, threeCopies } from "@/lib/copies";
import { reveal } from "@/lib/reveal";

const START_MS = 2000;

/** Three copies of a program. Stop one, and a new one takes its place, as Kubernetes would do it. */
export function TryKubernetes() {
  const [{ slots, said }, step] = useReducer(copiesStep, threeCopies);
  const answer = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);

  // On a phone the answer can be below the fold. Only after a press, not when a copy has started.
  useEffect(() => {
    if (pressed.current) reveal(answer.current, pressed.current);
    pressed.current = null;
  }, [slots]);

  return (
    <div className="stack-4">
      <div className="try stack-2" role="group" aria-labelledby="try-copies">
        <p id="try-copies" className="strong">
          Try it: stop a copy
        </p>
        <ul className="eyes">
          {slots.map(({ n, running }, place) => (
            // The place stays, so the button keeps the focus while the copy in it changes.
            <li key={place} className="eye-row">
              <p>{running ? `Copy ${n} is running` : `Copy ${n} is starting`}</p>
              <StopButton
                n={n}
                running={running}
                stop={(button) => {
                  pressed.current = button;
                  step({ stop: place });
                }}
                started={step}
              />
            </li>
          ))}
        </ul>
      </div>
      <div ref={answer} className="try-answer stack-2">
        <p aria-live="polite" className="strong">
          {said}
        </p>
        <p className="small quiet">The line that asks for this:</p>
        <p className="small">
          <code>replicas: 3</code>
        </p>
      </div>
      <p className="small quiet">This is a demo inside the page. Nothing is sent anywhere.</p>
    </div>
  );
}

function StopButton({ n, running, stop, started }: { n: number; running: boolean; stop: (button: HTMLElement) => void; started: (event: { start: number }) => void }) {
  useEffect(() => {
    if (running) return;
    const timer = setTimeout(() => started({ start: n }), START_MS);
    return () => clearTimeout(timer);
  }, [n, running, started]);

  return (
    <button type="button" className="eye-btn" aria-label={running ? undefined : `Copy ${n} is starting`} aria-disabled={!running || undefined} onClick={(e) => (running ? stop(e.currentTarget) : undefined)}>
      {running ? `Stop copy ${n}` : "Starting"}
    </button>
  );
}
