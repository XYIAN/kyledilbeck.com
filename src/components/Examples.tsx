"use client";

import { useEffect, useId, useRef, useState } from "react";
import { reveal } from "@/lib/reveal";

/** Small examples in plain words. The eye button shows the code behind one of them, one at a time. */
export function Examples({ items }: { items: readonly { say: string; code: string; notRun?: boolean }[] }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  const opened = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement>(null);

  // The example that closes may be above this one, and then everything moves up.
  useEffect(() => reveal(opened.current, pressed.current), [open]);

  return (
    <div className="stack-2">
      <h3 className="strong">What it looks like in code</h3>
      <ul className="eyes">
        {items.map(({ say, code, notRun }, i) => {
          const shown = open === i;
          return (
            <li key={say} className="stack-2">
              <div className="eye-row">
                <p>{say}</p>
                <button
                  type="button"
                  className="eye-btn"
                  aria-label={`${shown ? "Hide" : "Show"} code: ${say}`}
                  aria-expanded={shown}
                  aria-controls={shown ? `${id}-${i}` : undefined}
                  onClick={(e) => {
                    pressed.current = e.currentTarget;
                    setOpen(shown ? null : i);
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {shown ? <path d="M4 4l16 16" /> : null}
                  </svg>
                  {shown ? "Hide" : "Show"} code
                </button>
              </div>
              {shown ? (
                <div ref={opened} id={`${id}-${i}`} className="stack-2">
                  {/* Focusable, so the keyboard can scroll a long line into view. */}
                  <pre className="popup-code" tabIndex={0} role="region" aria-label={`Code: ${say}`}>
                    <code>{code}</code>
                  </pre>
                  {notRun ? <p className="small quiet">For illustration: the syntax is checked, but it has not been run.</p> : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="small quiet">Written for this page, not taken from a job.</p>
    </div>
  );
}
