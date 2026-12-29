// "Try it" in the Kubernetes popup: three copies of a program, and what happens when one stops. No React, so that
// tests/tools.test.mjs can run it.
type Copy = { n: number; running: boolean };
export type Copies = { slots: readonly Copy[]; made: number; said: string };
/** `stop` is a place in the list, `start` the number of a copy. */
export type CopiesEvent = { stop: number } | { start: number };

export const threeCopies: Copies = { slots: [1, 2, 3].map((n) => ({ n, running: true })), made: 3, said: "3 copies are running. Stop one and see what happens." };

export function copiesStep(now: Copies, event: CopiesEvent): Copies {
  if ("stop" in event) {
    const old = now.slots[event.stop];
    if (!old.running) return now;
    const n = now.made + 1;
    const slots = now.slots.map((s) => (s === old ? { n, running: false } : s));
    const left = slots.filter((s) => s.running).length;
    const rest = ["No copy is left, so the site is down until a new one starts.", "1 copy still runs, so the site stays up."][left] ?? `${left} copies still run, so the site stays up.`;
    return { slots, made: n, said: `Copy ${old.n} stopped. ${rest}` };
  }
  if (!now.slots.some((s) => s.n === event.start && !s.running)) return now;
  const slots = now.slots.map((s) => (s.n === event.start ? { ...s, running: true } : s));
  const up = slots.filter((s) => s.running).length;
  return { ...now, slots, said: `Copy ${event.start} took its place. ${up === 1 ? "1 copy is" : `${up} copies are`} running.` };
}
