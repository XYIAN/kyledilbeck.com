/** "Dec 23, 2026" from "2026-12-23", the same everywhere in the world. */
export const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
