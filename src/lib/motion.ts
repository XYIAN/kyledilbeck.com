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

/** Calls back when motion is switched on or off, by the button or by the system. */
export function onMotionChange(callback: () => void): () => void {
  const page = new MutationObserver(callback);
  page.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => page.disconnect();
}

/** Keeps following the visitor's choice, also from another tab or made while this page was kept for the Back button, and without one the system. */
export function followSystem(): () => void {
  const system = window.matchMedia(REDUCED);
  const follow = () => {
    let chosen = null;
    try {
      chosen = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage is blocked, so there is no remembered choice.
    }
    document.documentElement.dataset.motion = chosen === "on" || chosen === "off" ? chosen : system.matches ? "off" : "on";
  };
  const stored = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) follow();
  };
  const shown = (e: PageTransitionEvent) => {
    if (e.persisted) follow();
  };
  system.addEventListener("change", follow);
  window.addEventListener("storage", stored);
  window.addEventListener("pageshow", shown);
  // The setting may have changed after the script in <head> ran, and before anyone listened.
  follow();
  return () => {
    system.removeEventListener("change", follow);
    window.removeEventListener("storage", stored);
    window.removeEventListener("pageshow", shown);
  };
}
