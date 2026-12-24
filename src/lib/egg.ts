const EVENT = "easter-egg";

/** Lets the terminal start what EasterEgg.tsx shows. */
export const launchEgg = (): void => void document.dispatchEvent(new Event(EVENT));

export function onEgg(callback: () => void): () => void {
  document.addEventListener(EVENT, callback);
  return () => document.removeEventListener(EVENT, callback);
}
