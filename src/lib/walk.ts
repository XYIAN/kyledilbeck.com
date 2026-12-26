// The order in which the popup steps from tool to tool, and nothing else: docs/tool-popups.md, "Previous and next".

/** One place on the walk. The same tool at two jobs is two stops; from "Tools I use" there is no job. */
export type Stop = { tool: string; job?: string };

/** The labels under a job, in the order of the skills list. Ways of working are left out. */
export const jobTools = <Tool extends string>(
  skills: readonly { group: string; items: readonly Tool[] }[],
  tools: Partial<Record<Tool, { jobs: readonly string[] }>>,
  job: string,
): Tool[] => skills.filter((s) => s.group !== "Practice").flatMap((s) => s.items.filter((t) => tools[t]?.jobs.includes(job)));

/** Every tool of every job, in the order of the page. */
export const timelineStops = (jobs: readonly { id: string; tools: readonly string[] }[]): Stop[] =>
  jobs.flatMap(({ id, tools }) => tools.map((tool) => ({ tool, job: id })));

/** What comes before and after a stop, and its position within its job (without jobs: in the whole list). */
export function around(stops: readonly Stop[], at: Stop): { previous?: Stop; next?: Stop; position: number; total: number } {
  const index = stops.findIndex((s) => s.tool === at.tool && s.job === at.job);
  if (index < 0) throw new Error(`Not on the walk: ${at.tool} at ${at.job}`);
  const here = stops.filter((s) => s.job === at.job);
  return { previous: stops[index - 1], next: stops[index + 1], position: here.indexOf(stops[index]) + 1, total: here.length };
}

/** Pixels a finger must travel. */
const SWIPE = 48;

/** Which way a finger went, if it clearly went sideways. To the left is next, like turning a page. */
export function swipe(dx: number, dy: number): "previous" | "next" | undefined {
  if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 2) return undefined;
  return dx < 0 ? "next" : "previous";
}
