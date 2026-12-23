// Places jobs on one line of years, from the dates as written in site.ts ("Jul 2025", "2020", "Present").
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Months since year 0. An end date counts to the end of its month, or of its year if it has no month. */
export function toMonths(date: string, edge: "start" | "end", now: Date): number {
  if (date === "Present") return now.getUTCFullYear() * 12 + now.getUTCMonth() + 1;
  const [, month, year] = date.match(/^(?:([A-Z][a-z]{2}) )?(\d{4})$/) ?? [];
  const index = month ? MONTHS.indexOf(month) : edge === "end" ? 11 : 0;
  if (!year || index < 0) throw new Error(`Unreadable date: "${date}"`);
  return Number(year) * 12 + index + (edge === "end" ? 1 : 0);
}

export type Span = { from: number; width: number };

/** Each job's place on the line, in percent; the line runs from the first job's year to now. */
export function spans(jobs: readonly { start: string; end: string }[], now: Date): { firstYear: number; spans: Span[] } {
  const months = jobs.map((j) => [toMonths(j.start, "start", now), toMonths(j.end, "end", now)]);
  const firstYear = Math.floor(Math.min(...months.map(([start]) => start)) / 12);
  const origin = firstYear * 12;
  const length = toMonths("Present", "end", now) - origin;
  const percent = (n: number) => Math.round((n / length) * 1000) / 10;
  return { firstYear, spans: months.map(([start, end]) => ({ from: percent(start - origin), width: percent(end - start) })) };
}
