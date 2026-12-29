// "Try it" in the Web performance popup: a made-up page, and what each repair saves. Sizes in kilobytes.
export type Part = { id: string; ask: string; name: string; before: number; after: number };

export const parts: readonly Part[] = [
  { id: "size", ask: "Send the large picture in a size made for phones", name: "Large picture", before: 2400, after: 180 },
  { id: "later", ask: "Fetch pictures further down when the visitor gets there", name: "Pictures further down", before: 1200, after: 0 },
  { id: "code", ask: "Leave out code that nobody uses", name: "Code", before: 900, after: 200 },
];
export const TEXT_KB = 60;
/** 1.6 megabits a second, what Google's Lighthouse takes for a slow phone connection. */
const KB_PER_SECOND = 200;

export const size = (part: Part, on: readonly Part[]) => (on.includes(part) ? part.after : part.before);
export const seconds = (on: readonly Part[]) => (TEXT_KB + parts.reduce((sum, p) => sum + size(p, on), 0)) / KB_PER_SECOND;
