"use client";

import { useEffect, useRef, useState } from "react";
import { reveal } from "@/lib/reveal";

type Copy = { n: number; running: boolean };
const START_MS = 2000;
const copies = (n: number) => `${n} ${n === 1 ? "copy" : "copies"}`;

/** Three copies of a program. Stop one, and a new one takes its place, as Kubernetes would do it. */
export function TryKubernetes() {
  const [slots, setSlots] = useState<readonly Copy[]>([1, 2, 3].map((n) => ({ n, running: true })));
  const [said, setSaid] = useState("3 copies are running. Stop one and see what happens.");
  const answer = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);
  const made = useRef(3);
  const starts = useRef<number[]>([]);

  useEffect(() => () => starts.current.forEach(clearTimeout), []);
  // On a phone the answer can be below the fold.
  useEffect(() => {
    if (pressed.current) reveal(answer.current, pressed.current);
    pressed.current = null; // Only after a press, not when a copy has started.
  }, [slots]);

  const running = slots.filter((s) => s.running).length;

  function stop(place: number, button: HTMLElement) {
    const n = ++made.current;
    const left = running - 1;
    pressed.current = button;
    setSlots(slots.map((s, i) => (i === place ? { n, running: false } : s)));
    setSaid(`Copy ${slots[place].n} stopped. ${left ? `${copies(left)} still ${left === 1 ? "runs" : "run"}, so the site stays up.` : "No copy is left, so the site is down until a new one starts."}`);
    starts.current.push(window.setTimeout(() => start(n), START_MS));
  }

  function start(n: number) {
    setSlots((now) => {
      const next = now.map((s) => (s.n === n ? { n, running: true } : s));
      const up = next.filter((s) => s.running).length;
      setSaid(`Copy ${n} took its place. ${copies(up)} ${up === 1 ? "is" : "are"} running.`);
      return next;
    });
  }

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
              <button type="button" className="eye-btn" aria-disabled={!running || undefined} onClick={(e) => (running ? stop(place, e.currentTarget) : undefined)}>
                {running ? `Stop copy ${n}` : "Wait"}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div ref={answer} className="try-answer stack-2">
        <p aria-live="polite" className="strong">
          {said}
        </p>
        <p className="small quiet">All that Kubernetes was told:</p>
        <p className="small">
          <code>replicas: 3</code>
        </p>
      </div>
      <p className="small quiet">This is a demo inside the page. Nothing is sent anywhere.</p>
    </div>
  );
}
