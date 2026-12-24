/** A year of days as squares: one column a week, Sunday at the top. Returns one SVG path per level, which keeps the page small. */
export function calendarPaths(firstDay: string, levels: string, cell = 10, gap = 3): { width: number; height: number; paths: string[] } {
  const offset = new Date(`${firstDay}T00:00:00Z`).getUTCDay();
  const step = cell + gap;
  const paths = ["", "", "", "", ""];
  [...levels].forEach((level, i) => {
    const slot = offset + i;
    paths[Number(level)] += `M${Math.floor(slot / 7) * step} ${(slot % 7) * step}h${cell}v${cell}h-${cell}z`;
  });
  return { width: Math.ceil((offset + levels.length) / 7) * step - gap, height: 7 * step - gap, paths };
}

export const activeDays = (levels: string) => [...levels].filter((l) => l !== "0").length;
