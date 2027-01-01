# How the portfolio page grows

Status: built, in three slices.

## What Kyle decided (2026-12-30)

- **The older cards stay for now:** "maybe we can keep them for now and set it up like a search where it shows the
  features ones that i pick but then users cna click to toggle between all or client sites or my perosnal sites and
  games [...] in the future i might want to remove some or fine tune".
- **A "show more" button** "for more cards if user wants to see mroe (and if we have more)".
- **Order from the data:** "maybe we can even rank them in the json etc so we can have feauted then shown by rank and hten
  sort by release date or similar".

An earlier version of this plan had a limit of six own builds, no filter, and cards that leave. These answers replace that.

## What a visitor sees

1. The page opens on **Featured**: the cards Kyle picked, at most 4.
2. Above the cards is a row of buttons: Featured, All, and one for each category. Each says how many cards it has.
3. Below the cards is "Show more", only when there is more.

| View | Cards at first | "Show more" |
|---|---|---|
| Featured | All featured ones, at most 4 | Switches to All. The featured cards are first there too, so nothing moves and the next cards appear below |
| All, or a category | 8 | Adds the next 8, until all are shown |

The numbers are the same on a phone and on a desk. Two cards fit side by side on a desk, so 4 cards are two rows (about 1.2
laptop screens) and about 2 phone screens. 8 cards are about 4 phone screens. On an ultrawide screen four stand side by side
([screen-sizes.md](screen-sizes.md)).

## Why cards are held back

Measured on 2026-12-30 with copies of the two clips, next to the four older cards, all cards shown:

| Cards with a clip | All cards | Page speed (Lighthouse, phone) | On a phone | On a laptop | Clip files if one scrolls through |
|---|---|---|---|---|---|
| 2 (today) | 6 | 100 | 3.0 screens | 1.8 screens | 1.3 MB |
| 4 | 8 | 100 | 4.1 screens | 2.5 screens | 2.6 MB |
| 6 | 10 | 100 | 5.1 screens | 3.1 screens | 3.9 MB |
| 8 | 12 | 100 | 6.2 screens | 3.8 screens | 5.2 MB |
| 12 | 16 | 100 | 8.4 screens | 5.0 screens | 7.8 MB |

Speed is not the problem. Eight phone screens and 7.8 MB are. How smoothly many clips run on a slow computer was not
measured. On a tall upright screen up to 10 ran at once.

**What a card that is not shown loads: nothing.** All cards are in the HTML, and the ones held back have `display: none`.

- Their stills have `loading="lazy"`, and a browser does not fetch such a picture while it is not displayed. Only the very first card
  has an eager still, and it is always shown.
- Their clips start through an `IntersectionObserver`, which never reports a card without a box as visible.
- A clip that runs while its card is filtered away pauses, for the same reason.

Tried on 2026-12-30 in Chromium, with every card but the first hidden: only the first still and clip were fetched. Once shown,
the others loaded, and a running clip paused when its card was hidden again. A test keeps it so. On the same day
the tests of the cards and the clips also passed in Firefox and in WebKit, the engine of Safari, on a computer and as an iPhone.

## The data

Each entry of `projects` has four fields for this. The list is in its own file,
`src/content/projects.ts`. It is TypeScript and not JSON, so that a missing field or a mistyped category stops the build.

| Field | What | Who sets it |
|---|---|---|
| `category` | `"client"` or `"own"` | The thread that brings the card proposes it |
| `featured` | `true` for a card on the opening view. At most 4 | Kyle only |
| `rank` | 1, 2, 3 ... Each number once. May be missing | Kyle only |
| `released` | Year and month, like `"2026-12"`: when it was first public, or for a private build when its card went live. May be missing | The thread, from a source it names |

**The order,** the same in every view:

1. Featured cards before the others.
2. Lower rank first. Cards without a rank come after those with one.
3. Newer release first. Cards without a date come last.
4. Still equal: as in the file.

This is one pure function, `inOrder(projects)`. Visitors see neither ranks nor dates.

## The category buttons

- **A group of buttons** with the name "Show projects". The active one has `aria-pressed="true"`, and also looks different without
  color. Tab reaches each button, Enter and Space press it, and the focus stays on it. At least 44 pixels high.
- **Name for a screen reader:** "Client sites 3 projects".
- **After a press** a line above the cards says "Client sites: 3 of 3 projects", or on Featured "4 of 6". The second number is what "Show more" leads to. It is a polite live region, so it is also read out.
- **The address** becomes `/portfolio/?show=client`, so a view can be shared and survives a reload. It replaces the current
  entry of the history: one press of Back leaves the page, however often a visitor switched. An unknown value shows Featured.
  The canonical address stays `/portfolio/`.
- **"No results" cannot happen.** There is no text field. The buttons are made from the cards, so a category without a card has no
  button. A test checks that every button leads to at least one card.
- **Without JavaScript** there are no buttons, and all cards are shown.
- **Counting:** Google Analytics can count a changed address as another page view, if that is on in the property. This was not looked at.

## "Show more"

- A real button below the cards: "Show 8 more projects", or the number that is left.
- **The focus moves to the title of the first new card.** The same live line says "All: 14 of 14 projects".
- The button is gone when all cards are shown.
- After a switch of category the view starts again at 8.

## Motion

New cards rise the way cards do elsewhere on the site, once. Cards do not fly to new places. With motion off (the system's setting or the
button in the footer) they are simply there. Clips keep their rules (`docs/clip-cards.md`).

## Slices

Each is one issue and one pull request into `development`, with failing tests first. The page is right after every one.

| Slice | Issue | Tests first |
|---|---|---|
| 1. The data and the order | #123 | Unit: each of the four rules of the order, missing rank, missing date. At most 4 featured, no rank twice, valid months, text lengths, popup links unchanged |
| 2. The category buttons | #124 | Unit: every button has a card. Browser: mouse and keyboard, names and pressed state, live line, address, reload, Back, unknown value, no JavaScript, axe in every theme, 320 px with text at 200% |
| 3. "Show more" | #125 | Browser: 4 and 8 cards at first, the focus on the first new card, the line read out, the button gone at the end, nothing fetched for a card held back, a running clip pauses when filtered away, motion off. The two about clips also in Safari's engine and Firefox |

- After slice 1 all cards are still shown, in the new order. Slice 2 brings the opening view and the buttons. With 6 cards, "Show more"
  matters only on Featured, and there "All" does the same until slice 3.
- There are fewer than 8 cards today. So the tests open the page with a smaller step, on the real cards.
- Page speed is measured before and after slices 2 and 3.
- The popups on the home page link to Bluon (2 popups), Mumbo Beatz and Juan Ruiz Sourcing (9 popups). They look a project up by name and
  do not care about its order, category or view. If Kyle removes a card one day, those links are a choice of their own.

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
| Label (`kind`) | "My own game", "My own project": up to 20 characters |
| Text (`blurb`) | One or two sentences, up to 130 characters. What it is and what it is built with. Each word true today |
| Address (`href`) | If anyone can open it, the card and its dialog link to it. If not, it says "Private build, shown on request" |
| Page (`page`) | Its own page on this site, in plain words: [project-pages.md](project-pages.md) |
| `category` | `"own"` or `"client"` |
| `released` | Year and month, and where that date comes from |
| `featured`, `rank` | Left out. Kyle sets them, and says which card stops being featured when there are 4 |

"Shown on request" is a promise: the build has to run on the day someone asks.

Tests already check file sizes, the video formats, the missing sound track and the line for private builds
(`tests/clips.test.mjs`).

## What Kyle confirmed (2026-12-30)

- **Featured at the start, in this order:** Gatewright, Beak Mode, Pharos, XY Color Lab. Kyle, 2027-01-01: "Gatewright, Beak Mode,
  Pharos, XY Color Lab (Recommended)". Motion Lab, Mumbo Beatz and Juan Ruiz Sourcing were featured until then. They stand under
  All and in their category, by date.
- **The buttons:** Featured, All, Client sites, My own work.
- **Categories and dates:** all six as below. The dates only order cards without a rank, and visitors never see them.

| Card | Category | Released | Where the date comes from |
|---|---|---|---|
| Gatewright | My own work | 2026-12 | Card went live on 2026-12-30 |
| Motion Lab | My own work | 2026-12 | Card went live on 2026-12-30 |
| Pharos | My own work | 2027-01 | Card goes live with the release of 2027-01-01. Its clip was filmed on 2026-12-31 from the builder in American English |
| Beak Mode | My own work | 2027-01 | The month its card is made: set it to the month the card goes live. Its clip was filmed on 2027-01-01, with the dark blue night Kyle chose in it |
| XY Color Lab | My own work | 2027-01 | The month its card is made: set it to the month the card goes live. Its clip was filmed on 2027-01-01 from its first slice, with two pictures made in code |
| Juan Ruiz Sourcing | Client sites | 2025-08 | First commit of its public code. The launch day is not known |
| Mumbo Beatz | Client sites | 2025-06 | First commit of its public code. The launch day is not known |
| Bluon | Client sites | 2023-02 | End of the contract on this site's timeline |
| Open source | My own work | None | A collection, so it comes last |

**The next release, with Pharos or without.** The release of 2026-12-31 (pull request 143) left Pharos out with a revert that is
only on `production` (`a09108b`). A plain merge of `development` into `production` would now stop at conflicts, or leave parts of
Pharos out without a word. So:

1. Start the release branch at `development` and run `git merge -s ours origin/production`. It keeps the files of `development` as
   they are and marks the revert as dealt with. First check that `git log --no-merges origin/development..origin/production` shows
   only commits of a release, because a fix made on `production` alone would be lost.
2. With Pharos: check that `/portfolio/pharos/` is in the build. Without: take out its card, page, clips, pictures, tests and
   changelog line in a commit on the release branch, and check that the build does not name it.
3. Put these steps in the text of that pull request.
