# How the portfolio page grows

Status: a plan. Nothing here is built. The choices at the end are Kyle's.

Kyle, 2026-12-30: "i want to slowly replace the other cards with more items like gatewright and motion lab".

Today the page has six cards: two of Kyle's own builds with a clip (Gatewright, Motion Lab) and four older ones (Bluon,
Mumbo Beatz, Juan Ruiz Sourcing, Open source).

## How many cards

Measured on 2026-12-30 with copies of the two clips, next to the four older cards:

| Cards with a clip | Page speed (Lighthouse, phone) | Cards on a phone | Cards on a laptop | Clip files if one scrolls through |
|---|---|---|---|---|
| 2 (today) | 100 | 3.0 screens | 1.8 screens | 1.3 MB |
| 4 | 100 | 4.1 screens | 2.5 screens | 2.6 MB |
| 6 | 100 | 5.1 screens | 3.1 screens | 3.9 MB |
| 8 | 100 | 6.2 screens | 3.8 screens | 5.2 MB |
| 12 | 100 | 8.4 screens | 5.0 screens | 7.8 MB |

Speed is not the limit, because a clip loads only when its card is near the screen. Length and data are. At most 3 clips
ran at once on the phone and 4 on the laptop. On a tall upright screen (1440 x 2560) all of them ran up to 8. How smooth
that is on a slow computer was not measured.

- **At most 6 own builds and 8 cards in all.** A new build above that takes the place of an older one.
- **No filter.** With 8 cards, looking is quicker than choosing.
- **Two groups from the third own build on:** "My own builds", then "Client work". Each gets a heading, and the card
  titles go one heading level down.

## Order

1. The strongest build is first, because on a phone it is the only one seen without scrolling. Kyle picks it; today it is
   Gatewright.
2. The other own builds follow, newest first.
3. Client work comes after them, newest first.

The order is the order of the list in `src/content/site.ts`. No dates on the cards.

## The four older cards

They are more than cards: popups on the home page link to three of them.

| Project | Named in |
|---|---|
| Mumbo Beatz, Juan Ruiz Sourcing | 8 tool popups and 1 service popup, always together |
| Bluon | 2 service popups |
| Open source | No popup. The home page and the contact links lead to the same GitHub address |

- They move to "Client work", below the own builds. From then on, one leaves for each new build, so the page stays at six cards.
- **Proposed order of leaving:** Open source first, since nothing is lost. Then Bluon, which has a drawing and not a picture of
  the work. Mumbo Beatz and Juan Ruiz Sourcing last: they are live sites for real clients that a visitor can open.
- **A card that leaves keeps its popup links.** The list gets a mark such as `card: false`, and the page skips those.
- When the last one leaves, the heading "Client work" goes too. The testimonials stay on the page.

## What a new build delivers

A card is published as soon as it is pushed, because this repository is public. So the first three lines come before the push.

| What | Rule |
|---|---|
| Name | Checked for an existing product or trademark. Up to 18 characters |
| Content | Our own pictures, names and texts. No client data, no real people's data, no keys or addresses in view |
| Kyle's yes | On the name, the clip and the text |
| Clip | `<name>.mp4` (H.264, index at the front) and `<name>.webm` (VP9), each at most 1,000,000 bytes |
| Picture | 960 x 540, 10 to 15 seconds, ends so that it can start again. No sound track |
| Safe area | The card cuts about 48 pixels off the left and right sides. The button covers the lower right corner |
| Flashing | No more than three flashes in any second (WCAG 2.3.1). Both clips of today were checked |
| Still | `<name>.webp`, the first picture of the clip, at most 40,000 bytes |
| Label | "My own game", "My own project": up to 20 characters |
| Text | One or two sentences, up to 130 characters. What it is and what it is built with. Each word true today |
| Address | If anyone can open it, the card links to it. If not, it says "Private build, shown on request" |

"Shown on request" is a promise: the build has to run on the day someone asks.

Tests already check file sizes, the video formats, the missing sound track and the line for private builds
(`tests/clips.test.mjs`). To add with the first new card: text lengths, the number of cards, the size of the
picture and its length.

## Steps

1. **With the next build that is ready:** its card, the two groups, `card: false`, and the tests. Open source leaves.
2. **With each build after it:** its card, and the next older one leaves. Each in its own pull request.

## For Kyle to decide

**1. What happens to the four older cards?**

- **Move them below, one leaves for each new build (recommended).** The page never gets thin, and live client sites stay the longest.
- **Keep them all in "Client work".** The page gets longer, and at 8 cards there is room for only 4 own builds.
- **Remove all four with the next build.** Only own builds are left: three cards, and no client site to open.

**2. In which order do your own builds stand?**

- **Your strongest first, then newest first (recommended).** Gatewright stays on top until you name another one.
- **Always newest first.** Nothing to decide, but a small build can push the best one down.

**3. How many of your own builds at most?**

- **Six (recommended).** If an older card leaves for each new build, the page stays at six cards, about three screens on a phone. A seventh build replaces one.
- **No limit.** Nothing has to go, but the page grows by about half a phone screen with each card, and would need a filter one day.
