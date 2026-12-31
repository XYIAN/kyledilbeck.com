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
/** A project's own page, /portfolio/<slug>/. It needs a clip. Design: docs/project-pages.md. */
export type ProjectPage = {
  /** Never changes once it was live. */
  slug: string;
  about: readonly string[];
  shows: readonly { name: string; text: string }[];
};
type Card = Order & { category: "client" | "own"; kind: string; blurb: string; picture: { image: string } | { art: Art } | { clip: string } };
export type LinkedProject = Card & { name: ProjectName; href: string; source?: string; page?: undefined };
type PrivateProject = Card & { name: string; href?: undefined; page?: ProjectPage };
export type ProjectName = "Bluon" | "Mumbo Beatz" | "Juan Ruiz Sourcing" | "Open source";

export type Project = LinkedProject | PrivateProject;
export const projects: readonly Project[] = [
  { name: "Gatewright", category: "own", featured: true, rank: 1, released: "2026-12", picture: { clip: "gatewright" }, kind: "My own game", blurb: "A space game for the browser, built with Svelte and TypeScript. It draws everything with its own code, without a game engine.",
    page: {
      slug: "gatewright",
      about: [
        "You fly a small ship, fight off raiders and dock at your base, the Roost. There you sell your cargo and spend the credits on the ship or on the base.",
        "A star map shows the worlds and the routes between them. A jump takes you from one world to the next.",
      ],
      shows: [
        { name: "Drawing in code", text: "The planets, the ships and the jump are drawn by the game's own code, many times a second." },
        { name: "Screens that explain themselves", text: "The base has tabs for ship, base, quests and map, and each upgrade says what you have now and what comes next." },
        { name: "Svelte and TypeScript", text: "The flight and the menus are one app in the browser. There is nothing to install." },
      ],
    },
  },
  { name: "Motion Lab", category: "own", featured: true, rank: 2, released: "2026-12", picture: { clip: "motion-lab" }, kind: "My own project", blurb: "Six small pieces on how things move on a screen, built in Svelte without an animation library.",
    page: {
      slug: "motion-lab",
      about: [
        "Each piece runs on the page, explains itself and shows its code.",
        "The clip shows stars that rush past while a button is held, a picture that grows into its own page, a list you sort by dragging, a chart that follows the pointer, and cards you can throw.",
      ],
      shows: [
        { name: "Motion with a reason", text: "A picture that grows into its page shows where you went, and shrinks back to show where you came from." },
        { name: "More than a mouse", text: "The list can be sorted by drag, touch or keyboard, and the chart answers to the arrow keys." },
        { name: "Springs by hand", text: "A thrown card lands where its momentum takes it. The movement is written for the piece, not taken from a library." },
      ],
    },
  },
  { name: "Mumbo Beatz", category: "client", featured: true, rank: 3, released: "2025-06", href: "https://mumbobeatz.com", source: "https://github.com/XYIANSoftware/mumbo-web", picture: { image: "/images/work-mumbo-beatz.webp" }, kind: "XYIAN Software", blurb: "Artist site built with Next.js and deployed on Netlify." },
  { name: "Juan Ruiz Sourcing", category: "client", featured: true, rank: 4, released: "2025-08", href: "https://juanruiz.work", source: "https://github.com/XYIANSoftware/ruiz-sourcing", picture: { image: "/images/work-juan-ruiz-sourcing.webp" }, kind: "XYIAN Software", blurb: "Consultant's site built with Next.js and deployed on Netlify." },
  { name: "Pharos", category: "own", released: "2026-12", picture: { clip: "pharos" }, kind: "My own project", blurb: "A builder for a one-page link site, made with Next.js. Pick three colors, add your links, and choose what moves behind them.",
    page: {
      slug: "pharos",
      about: [
        "It makes one page with your name and your links as buttons, in four short steps: three colors, a background, your name and links, and what lies behind the page.",
        "A small preview follows each choice. The finished page stands alone in the colors you picked. The clip shows it with a made-up name.",
      ],
      shows: [
        { name: "Words you can read", text: "Pick any background, and the builder decides whether the words on it are light or dark, and says so." },
        { name: "Moving light, with a way out", text: "Lights, an aurora, a tide or stars can move behind the page. One choice stands still, and a button stops all motion." },
        { name: "A form in small steps", text: "Each step asks for one thing. Links can be added, moved up or down, and removed." },
      ],
    },
  },
  { name: "Beak Mode", category: "own", released: "2026-12", picture: { clip: "beak-mode" }, kind: "My own game", blurb: "A small bird eats to fly and races a sparrow through three hoops. A browser game built with Svelte and TypeScript.",
    page: {
      slug: "beak-mode",
      about: [
        "You are Pip, a small hungry bird. Food fills the flight meter, and flying uses it up.",
        "At the birdbath a sparrow waits for a race through three hoops. Be first through the last one and Pip wins a feather.",
      ],
      shows: [
        { name: "One rule you can see", text: "The feathers of the meter show how much flight is left, and a mark shows how much a takeoff needs." },
        { name: "A rival in the air", text: "The sparrow flies the same three hoops at the same time, so you always see who is ahead." },
        { name: "Hints where you need them", text: "The keys stand along the bottom of the screen, and one short line says what to try next." },
      ],
    },
  },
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

/** The buttons above the cards. `id` is in the address (?show=client), so it never changes once it was live. */
const views: readonly { id: string; name: string; has: (p: Pick<Card, "category" | "featured">) => boolean }[] = [
  { id: "featured", name: "Featured", has: (p) => p.featured ?? false },
  { id: "all", name: "All", has: () => true },
  { id: "client", name: "Client sites", has: (p) => p.category === "client" },
  { id: "own", name: "My own work", has: (p) => p.category === "own" },
];

export type View = { id: string; name: string; cards: number[] };

/** Which cards of the list each button shows. A button without a card is left out. The page opens on the first one. */
export const viewsOf = (list: readonly Pick<Card, "category" | "featured">[]): View[] =>
  views.map(({ id, name, has }) => ({ id, name, cards: list.flatMap((p, i) => (has(p) ? i : [])) })).filter((v) => v.cards.length > 0);

/** The projects anyone can open, by name: only these can be named in a popup. */
export const linkedProjects = (names: readonly ProjectName[] = []) =>
  projects.filter((p): p is LinkedProject => p.href !== undefined && names.includes(p.name));
