# A page per project

Kyle, 2026-12-30, on where a card leads: "A page per project on kyledilbeck.com first". So a build that nobody can open yet
still has a page to read, and an address to share.

A project in `src/content/projects.ts` may have a `page`. Its card then leads to `/portfolio/<slug>/`, through the dialog that a press on the card opens ([card-dialog.md](card-dialog.md)).

| Field | What | Rule |
|---|---|---|
| `slug` | The last part of the address | Small letters and dashes. Never changes once it was live |
| `about` | What it is, in one or two paragraphs | Plain words. Only what the clip shows or the card already says |
| `shows` | What it shows of Kyle's skills: a name and a sentence each | 2 to 4. Each one true today |

## What a visitor sees

1. The label and the name of the project, and the sentence from its card.
2. The clip, larger than on the card, with the same button and the same rules ([clip-cards.md](clip-cards.md)): silent, only
   while it is on the screen, and a still picture for those who ask for less motion.
3. "What it is" and "What it shows".
4. For a build that is live: the app itself, after a press ([live-projects.md](live-projects.md)). For one without an address: "This is a private build, not public yet. I can show it on request." No link to its code.
5. A link back to the portfolio, and the usual band to get in touch.

## Rules

- **It is as public as a card.** This repository can be read by anyone, so the words are published as soon as they are pushed.
  The table "What a new build delivers" in [portfolio-plan.md](portfolio-plan.md) counts for them too.
- **The card is pressed anywhere,** and opens its dialog, except on the button of its clip, which lies above the link.
- **The still is fetched first** (`first`), because it is the largest thing on the page.
- Each page has its own title, description and canonical address, and is in the sitemap.
- **Each page has its own share picture,** the one LinkedIn or a chat shows for a link (Kyle, 2026-12-31): the still of its clip
  with the name of the project on it, 1200 x 630, at `/portfolio/<slug>/share.jpg`. The build makes it from the still, so a new
  still needs no second step and the two cannot drift apart. Nothing else to do for a new project. Pages without a project keep
  the picture of the whole site, `src/app/opengraph-image.png`.
- A page needs a clip. A card without one leads where it led before.

Code: `src/app/portfolio/[slug]/page.tsx`, `src/app/portfolio/[slug]/share.jpg/route.tsx`, `src/components/Clip.tsx` (`wide`), `src/content/projects.ts`.
Tests: `tests/project-pages.test.mjs`, `e2e/site/project-pages.spec.ts`.
