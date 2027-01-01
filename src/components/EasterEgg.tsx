"use client";

import { useEffect, useState } from "react";
import { onEgg } from "@/lib/egg";
import { showHiddenTheme } from "@/lib/theme";

const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const TAPS = 5;
const TAP_PAUSE = 800;

const HELLO = `
  Hello! You look under the hood too.
  Try: up up down down left right left right B A
  Or press Ctrl K and ask for the boss: sudo
  No keyboard? Tap my portrait five times.
`;

/** For the curious: the Konami code, or five quick taps on the portrait, shows the hidden theme and sends a drone across. */
export function EasterEgg() {
  const [found, setFound] = useState<{ flight: number; leave: () => void }>();

  useEffect(() => {
    console.log(HELLO);
    let step = 0;
    let taps = 0;
    let last = 0;
    let done = -TAP_PAUSE;
    const open = () => {
      const leave = showHiddenTheme();
      setFound((f) => ({ flight: (f?.flight ?? 0) + 1, leave: f?.leave ?? leave }));
    };
    const key = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const pressed = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (pressed === CODE[step]) step += 1;
      // A third "up" still counts as the first two.
      else if (!(pressed === "ArrowUp" && step === 2)) step = pressed === CODE[0] ? 1 : 0;
      if (step === CODE.length) {
        step = 0;
        open();
      }
    };
    const tap = (e: MouseEvent) => {
      // The hidden theme has wider letters, so a link may slide under a finger that taps on. Those taps do nothing.
      if (e.timeStamp - done < TAP_PAUSE) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!(e.target instanceof Element && e.target.closest(".portrait-frame"))) return;
      taps = e.timeStamp - last < TAP_PAUSE ? taps + 1 : 1;
      last = e.timeStamp;
      if (taps === TAPS) {
        taps = 0;
        done = last;
        open();
      }
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", tap, { capture: true });
    const stop = onEgg(open);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", tap, { capture: true });
      stop();
    };
  }, []);

  return (
    <>
      <div role="status">
        {found ? (
          <div className="card toast stack-2">
            <p className="strong">You found the hidden theme.</p>
            <p className="small quiet">The drone is for the 200+ sites where I programmed drone flights at D&amp;D.</p>
            <button
              type="button"
              className="chip chip-btn color-btn"
              onClick={() => {
                found.leave();
                setFound(undefined);
              }}
            >
              Back to normal
            </button>
          </div>
        ) : null}
      </div>
      {found ? (
        <svg key={found.flight} className="drone" viewBox="0 0 96 40" aria-hidden="true" focusable="false">
          <path d="M6 8h28M62 8h28M20 8v8M76 8v8M20 16h56M36 32l-6 6M60 32l6 6" />
          <rect x="34" y="14" width="28" height="18" rx="7" />
          <circle cx="48" cy="24" r="4" />
        </svg>
      ) : null}
    </>
  );
}
