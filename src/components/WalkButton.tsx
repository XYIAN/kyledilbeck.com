export type Way = "previous" | "next";

/**
 * One of the two buttons at the bottom of a popup that walks through a list. `to` is what comes next, and nothing at the
 * ends: the button stays there then, because `disabled` would drop the focus.
 */
export function WalkButton({ way, to, at, step }: { way: Way; to?: string; at?: string; step: (way: Way) => void }) {
  return (
    <button type="button" className="walk-btn" data-way={way} aria-disabled={!to || undefined} onClick={() => step(way)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={way === "next" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
      </svg>
      <span className="walk-to">
        <span className="small quiet walk-way">
          {way === "next" ? "Next" : "Previous"}
          {at ? ` at ${at}` : null}
          <span className="sr-only">: </span>
        </span>
        <span className="strong">{to ?? (way === "next" ? "At the end" : "At the start")}</span>
      </span>
    </button>
  );
}
