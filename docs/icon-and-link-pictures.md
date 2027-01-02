# The site's icon, and the picture a link shows

Kyle, 2027-01-01, from a sheet of proposals: icon "number 4 for now but i want to revisit it later", not gold by default, since
new visitors get the blue theme. Link pictures: "7, 9, 12".

## The mark

The serif KD of Kyle's own logo, its two letters only. `src/content/mark.ts` holds the outlines, and everything below is drawn
from them. No editor's data came along: the file holds numbers, no names.

**To change the icon:** put other outlines and their box into `src/content/mark.ts`, run `npm run icons`, and commit what it wrote.
The link pictures follow at the next build.

## Icons

`scripts/icons.mjs` writes them. The colors come from the palettes of the blue theme.

| File | Where it shows | Look |
|---|---|---|
| `src/app/icon.svg` | The tab, in most browsers | No background. Dark navy on a light tab bar, light blue on a dark one |
| `src/app/favicon.ico` (16, 32, 48) | Browsers that take no SVG, and search results | No background. One blue for both, as such a browser cannot be told which tab bar it has |
| `src/app/apple-icon.png` (180) | The home screen of an iPhone or iPad | Light blue on the dark ground of the blue theme. iOS paints what is clear black, so it has a ground |
| `public/icons/icon-192.png`, `icon-512.png` | Android's home screen | The same |
| `public/icons/maskable-512.png` | Android, cut to a circle or another shape | The same, with the mark inside the middle that is never cut |

- **It can be read at 16 pixels:** `icon.svg` stands out at least 4 to 1 from a light and from a dark tab bar. `favicon.ico` has one
  blue for both, so there it is 2.5 to 3.4 to 1, with thicker letters at 16 pixels.
- `src/app/manifest.ts` names the site and its Android icons. It opens in the browser as always, not as an app.
- The tab follows the device, not the theme a visitor chose on the site.

## Link pictures

What iMessage, Discord, Slack, LinkedIn and X show for a link: 1200 x 630, JPEG, at most 300 KB. The build draws them, so new
words or a new still need no second step.

| Page | Address | Picture |
|---|---|---|
| Home, and every page not named here | `/share.jpg` | Name, title, tagline, and the first three featured projects at a slant |
| Portfolio | `/portfolio/share.jpg` | "Featured Work" beside the first four featured projects |
| A project | `/portfolio/<slug>/share.jpg` | The whole still of its clip in a frame, its name below, the still out of focus behind |

Each has the mark in light blue and the address of the site. A service keeps a picture for days: after a release an old one can
still show up where the link was posted before.

Code: `src/content/mark.ts`, `src/lib/palette.ts`, `src/lib/share.tsx`, the three `share.jpg/route.tsx`, `src/lib/metadata.ts`.
Tests: `tests/icons.test.mjs`, `tests/share-pictures.test.mjs`, `tests/project-pages.test.mjs`.
