// The portfolio cards. Design, rules for a new card, and where each date comes from: docs/portfolio-plan.md.
// Pictures are the public home pages as captured on 2026-12-23.
// Bluon has a drawing, because its site today may be a later redesign. `source` is the site's public code.
// Without `href` it is a private build: the card says so. `clip` names three files in public/clips (docs/clip-cards.md).
import type { Art } from "@/components/WorkArt";

type Order = {
  /** On the opening view, at most 4. Only Kyle sets this and the rank. */
  featured?: true;
  /** 1 is first. Each number once. */
  rank?: number;
  /** Year and month, "2026-12": first public, or for a private build the month its card went live. */
  released?: string;
};
type Project = Order & { category: "client" | "own"; kind: string; blurb: string; picture: { image: string } | { art: Art } | { clip: string } };
export type LinkedProject = Project & { name: ProjectName; href: string; source?: string };
type PrivateProject = Project & { name: string; href?: undefined };
export type ProjectName = "Bluon" | "Mumbo Beatz" | "Juan Ruiz Sourcing" | "Open source";

export const projects: readonly (LinkedProject | PrivateProject)[] = [
  { name: "Gatewright", category: "own", featured: true, rank: 1, released: "2026-12", picture: { clip: "gatewright" }, kind: "My own game", blurb: "A space game for the browser, built with Svelte and TypeScript. It draws everything with its own code, without a game engine." },
  { name: "Motion Lab", category: "own", featured: true, rank: 2, released: "2026-12", picture: { clip: "motion-lab" }, kind: "My own project", blurb: "Six small pieces on how things move on a screen, built in Svelte without an animation library." },
  { name: "Mumbo Beatz", category: "client", featured: true, rank: 3, released: "2025-06", href: "https://mumbobeatz.com", source: "https://github.com/XYIANSoftware/mumbo-web", picture: { image: "/images/work-mumbo-beatz.webp" }, kind: "XYIAN Software", blurb: "Artist site built with Next.js and deployed on Netlify." },
  { name: "Juan Ruiz Sourcing", category: "client", featured: true, rank: 4, released: "2025-08", href: "https://juanruiz.work", source: "https://github.com/XYIANSoftware/ruiz-sourcing", picture: { image: "/images/work-juan-ruiz-sourcing.webp" }, kind: "XYIAN Software", blurb: "Consultant's site built with Next.js and deployed on Netlify." },
  { name: "Bluon", category: "client", released: "2023-02", href: "https://bluon.com", picture: { art: "rebuild" }, kind: "Contract", blurb: "Rebuilt the company site from legacy PHP to React and Node, mobile first." },
  { name: "Open source", category: "own", href: "https://github.com/XYIAN", picture: { art: "branches" }, kind: "GitHub", blurb: "Public repositories from XYIAN and XYIAN Software." },
];

/** Featured first, then by rank, then the newest. What is missing comes last, and equals stay as they are in the file. */
export const inOrder = <T extends Order>(list: readonly T[]): T[] =>
  list.toSorted(
    (a, b) =>
      Number(b.featured ?? false) - Number(a.featured ?? false) ||
      (a.rank ?? Number.MAX_SAFE_INTEGER) - (b.rank ?? Number.MAX_SAFE_INTEGER) ||
      (b.released ?? "").localeCompare(a.released ?? ""),
  );

/** The projects anyone can open, by name: only these can be named in a popup. */
export const linkedProjects = (names: readonly ProjectName[] = []) =>
  projects.filter((p): p is LinkedProject => p.href !== undefined && names.includes(p.name));
