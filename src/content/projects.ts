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
/** An app that can be tried on its project's page. Design and rules: docs/live-projects.md. */
export type LiveApp = {
  /** Its own address, with the slash at the end. The page's policy allows frames from here (scripts/csp.mjs). */
  url: string;
  /** The name of the frame for a screen reader. */
  title: string;
  /** In pixels. */
  height: number;
};
/** A project's own page, /portfolio/<slug>/. It needs a clip. Design: docs/project-pages.md. */
export type ProjectPage = {
  /** Never changes once it was live. */
  slug: string;
  about: readonly string[];
  shows: readonly { name: string; text: string }[];
  live?: LiveApp;
};
type Card = Order & {
  category: "client" | "own";
  kind: string;
  blurb: string;
  /** The back of the card and the dialog behind it: docs/card-dialog.md. */
  back: string;
  /** More pictures for the dialog, in public/images/projects. */
  pictures?: readonly { file: string; alt: string }[];
  picture: { image: string } | { art: Art } | { clip: string };
};
export type LinkedProject = Card & { name: ProjectName; href: string; source?: string; page?: undefined };
type PrivateProject = Card & { name: string; href?: undefined; page?: ProjectPage };
export type ProjectName = "Bluon" | "Mumbo Beatz" | "Juan Ruiz Sourcing" | "Open source";

export type Project = LinkedProject | PrivateProject;
export const projects: readonly Project[] = [
  { name: "Gatewright", category: "own", featured: true, rank: 1, released: "2026-12", picture: { clip: "gatewright" }, kind: "My own game", blurb: "A space game for the browser, built with Svelte and TypeScript. It draws everything with its own code, without a game engine.", back: "Fly, fight and trade between worlds, then dock at your base and build it up.",
    pictures: [
      { file: "gatewright-jump.webp", alt: "Stars stretch into lines around a small ship as it jumps to another world" },
      { file: "gatewright-arrival.webp", alt: "The ship in front of a large golden planet, with a round radar beside it" },
    ],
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
  { name: "Motion Lab", category: "own", released: "2026-12", picture: { clip: "motion-lab" }, kind: "My own project", blurb: "Six small pieces on how things move on a screen, built in Svelte without an animation library.", back: "Each piece runs on the page, explains itself and shows its code.",
    pictures: [
      { file: "motion-lab-gallery.webp", alt: "A gallery of drawn posters, each of which grows into its own page" },
      { file: "motion-lab-chart.webp", alt: "A line chart with a small box that shows the values under the pointer" },
    ],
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
  { name: "Mumbo Beatz", category: "client", released: "2025-06", href: "https://mumbobeatz.com", source: "https://github.com/XYIANSoftware/mumbo-web", picture: { image: "/images/work-mumbo-beatz.webp" }, kind: "XYIAN Software", blurb: "Artist site built with Next.js and deployed on Netlify.", back: "A DJ's own site: his music, events and highlights in one place." },
  { name: "Juan Ruiz Sourcing", category: "client", released: "2025-08", href: "https://juanruiz.work", source: "https://github.com/XYIANSoftware/ruiz-sourcing", picture: { image: "/images/work-juan-ruiz-sourcing.webp" }, kind: "XYIAN Software", blurb: "Consultant's site built with Next.js and deployed on Netlify.", back: "A calm three-page site: who he is, what he does and how to reach him." },
  { name: "Pharos", category: "own", featured: true, rank: 3, released: "2027-01", picture: { clip: "pharos" }, kind: "My own project", blurb: "A builder for a one-page link site, made with Next.js. Pick three colors, add your links, and choose what moves behind them.", back: "Four short steps, a preview that follows each choice, and a page that stands alone.",
    pictures: [
      { file: "pharos-page.webp", alt: "A finished page: a made-up name, two buttons with links, and streaks of light behind them" },
    ],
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
  { name: "Beak Mode", category: "own", featured: true, rank: 2, released: "2027-01", picture: { clip: "beak-mode" }, kind: "My own game", blurb: "A small bird eats to fly and races a sparrow through three hoops. A browser game built with Svelte and TypeScript.", back: "Eat to fill the flight meter, then beat a sparrow through three hoops to win a feather.",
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
  { name: "XY Color Lab", category: "own", featured: true, rank: 4, released: "2027-01", picture: { clip: "xy-color-lab" }, kind: "My own project", blurb: "Choose a picture and get its main colors, each with its codes. Made with Next.js, and the picture never leaves your device.", back: "Choose a picture, press a color, and read it as HEX, RGB, HSL or OKLCH.",
    page: {
      slug: "xy-color-lab",
      live: { url: "https://xy-color-lab.netlify.app/", title: "XY Color Lab, the live app", height: 760 },
      about: [
        "It finds up to five main colors in a picture, the one that fills the most of it first. Press a color to see its codes.",
        "The palette is there again when you come back, and one button forgets it. The clip shows it with two pictures drawn for the film.",
      ],
      shows: [
        { name: "Nothing is sent", text: "The browser reads the picture itself. The picture is not kept, and the colors stay on your device." },
        { name: "The math by hand", text: "Finding the main colors and writing each one four ways is the lab's own code, not a library's." },
        { name: "More than color", text: "The open color also has a thicker edge and the word Open under it, and the keyboard reaches every color." },
      ],
    },
  },
  { name: "Bluon", category: "client", released: "2023-02", href: "https://bluon.com", picture: { art: "rebuild" }, kind: "Contract", blurb: "Rebuilt the company site from legacy PHP to React and Node, mobile first.", back: "The old PHP site became React pages with a Node server, laid out for phones first." },
  { name: "Open source", category: "own", href: "https://github.com/XYIAN", picture: { art: "branches" }, kind: "GitHub", blurb: "Public repositories from XYIAN and XYIAN Software.", back: "The code behind some of these projects, and small examples anyone can read and run." },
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
