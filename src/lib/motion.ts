// Animations on or off. The page itself is the truth: data-motion on <html>, "on" or "off". The stylesheet
// (base/_motion.scss) and every script that moves something look only at that.

const STORAGE_KEY = "motion";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Runs in <head> before anything is painted: the visitor's own choice, or else their system's setting. */
export const motionScript = `(function(){var m;try{m=localStorage.getItem("${STORAGE_KEY}")}catch(e){}document.documentElement.dataset.motion=m==="on"||m==="off"?m:matchMedia("${REDUCED}").matches?"off":"on"})()`;

export const motionOn = (): boolean => document.documentElement.dataset.motion === "on";

export function toggleMotion(): void {
  const next = motionOn() ? "off" : "on";
  document.documentElement.dataset.motion = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked (private window): the choice lasts for this page only.
  }
}

/** Keeps following the system for as long as the visitor has not chosen. */
export function followSystem(): () => void {
  const system = window.matchMedia(REDUCED);
  const follow = () => {
    let chosen = null;
    try {
      chosen = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage is blocked, so there is no remembered choice.
    }
    if (chosen === null) document.documentElement.dataset.motion = system.matches ? "off" : "on";
  };
  system.addEventListener("change", follow);
  // The setting may have changed after the script in <head> ran, and before anyone listened.
  follow();
  return () => system.removeEventListener("change", follow);
}
