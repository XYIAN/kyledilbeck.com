"use client";

import { useEffect, useRef, useState } from "react";
import { canCount, choice, choose, onAsk, startAnalytics } from "@/lib/analytics";
import { afterLoad } from "@/lib/idle";

/** Asks once whether a visit may be counted, and starts Google Analytics after a yes. Design: docs/counting-visits.md. */
export function Consent() {
  const [asking, setAsking] = useState(false);
  const box = useRef<HTMLElement>(null);
  /** The footer button, if that is what brought the banner back. */
  const opener = useRef<HTMLElement>(null);

  useEffect(
    () =>
      afterLoad(() => {
        if (!canCount()) return;
        const chosen = choice();
        if (chosen === "yes") startAnalytics();
        if (!chosen) setAsking(true);
      }),
    [],
  );

  useEffect(
    () =>
      onAsk((button) => {
        opener.current = button;
        setAsking(true);
        box.current?.focus(); // It may be there already.
      }),
    [],
  );

  useEffect(() => {
    if (asking && opener.current) box.current?.focus();
  }, [asking]);

  if (!asking) return null;

  const answer = (yes: boolean) => {
    choose(yes);
    setAsking(false);
    opener.current?.focus();
    opener.current = null;
  };

  return (
    <section ref={box} className="consent" aria-label="Cookie choice" tabIndex={-1}>
      <div className="stack-2">
        <p className="strong">May I count your visit?</p>
        <p className="small">If you accept, Google Analytics sets cookies and shows me which pages people read. Not for advertising.</p>
      </div>
      <div className="consent-buttons">
        <button type="button" className="btn" onClick={() => answer(false)}>
          Decline
        </button>
        <button type="button" className="btn" onClick={() => answer(true)}>
          Accept
        </button>
      </div>
    </section>
  );
}
