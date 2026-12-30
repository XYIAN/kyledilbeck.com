"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { applyChoice, canCount, choice, choose, onAsk, onChoice } from "@/lib/analytics";
import { returnFocusLater } from "@/components/CookieButton";
import { afterLoad } from "@/lib/idle";

/** Asks once whether a visit may be counted, and starts Google Analytics after a yes. Design: docs/counting-visits.md. */
export function Consent() {
  const [asking, setAsking] = useState(false);
  const box = useRef<HTMLElement>(null);
  /** The footer button, if that is what brought the banner back. */
  const opener = useRef<HTMLElement>(null);

  useEffect(() => {
    const follow = () => {
      applyChoice();
      setAsking(canCount() && !choice());
    };
    const cancel = afterLoad(follow);
    const stop = onChoice(follow);
    return () => {
      cancel();
      stop();
    };
  }, []);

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
    const reloads = choose(yes ? "yes" : "no");
    if (reloads && opener.current) returnFocusLater();
    setAsking(false);
    opener.current?.focus();
    opener.current = null;
  };

  return (
    <section ref={box} className="consent" aria-label="Cookie choice" aria-describedby="consent-text" tabIndex={-1}>
      <div id="consent-text" className="consent-text">
        <p className="strong">May I count your visit?</p>{" "}
        <p className="small">
          If you accept, Google Analytics uses cookies to tell me which pages you read, roughly where you are and your device. Not for ads. <Link href="/privacy/">Privacy</Link>
        </p>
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
