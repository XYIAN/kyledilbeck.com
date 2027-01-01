# Screen sizes

Kyle, 2026-12-31: "make sure we do mobile first design method", with "proper breakpoints and testing for mobile, tablet,
desktop and ultrawide". This page is the one place that names them.

## The breakpoints

The phone has no breakpoint: a style without one is the phone's, and a larger screen adds to it. The names live in
`src/styles/_screens.scss`. Write `@include screens.from("tablet")`, never a width.

| Name | From | What changes there | In Tailwind |
|---|---|---|---|
| (phone) | 0 | One column | no prefix |
| `pair` | 40rem, 640 px | Cards stand in twos | `sm:` |
| `tablet` | 48rem, 768 px | Links in the top bar, popups as a box, the portrait beside the words | `md:` |
| `split` | 56rem, 896 px | The timeline puts the tools beside each job | none |
| `desktop` | 64rem, 1024 px | Short cards stand in threes | `lg:` |
| `beside` | 84rem, 1344 px | There is room for Book a Call beside the page | none |
| `ultrawide` | 144rem, 2304 px | Portfolio cards stand in fours | none |

A media query's rem follows the browser's text size, not the text size of the page.

## What must hold at four sizes

| | Phone, 390 x 844 | Tablet, 768 x 1024 | Desktop, 1440 x 900 | Ultrawide, 2560 x 1080 |
|---|---|---|---|---|
| Sideways scroll | None | None | None | None |
| Links in the top bar | Behind a menu button ([menu-button.md](menu-button.md)) | On the row of the name | The same | The same |
| Portfolio cards side by side | 1 | 2 | 2 | 4 |
| "What I do" side by side | 1 | 2 | 3 | 3 |
| Things to press | 44 px or more each way | 44 px or more each way | | |
| Book a Call, floating | On a solid bar | On a solid bar | Beside the page | Beside the page |

- **A low window,** up to 30rem high, such as a phone on its side: the top bar scrolls away with the page.
- **Ultrawide:** the page stays 64rem wide, in the middle, and a line of text at most 48rem. The background and the top bar
  run across the whole screen.
- **The portfolio cards are the one thing wider than the page.** From `ultrawide` up they stand in fours: the two in the middle
  stay exactly where two stood, in line with the heading and the top bar, and one more stands on each side. So a card is as
  large as on a desktop, the opening view is one row, and eight cards are two. Three in a row would leave the fourth featured
  card alone. The breakpoint is where the four fit and Book a Call still has its room beside them.
- **Things to press:** a link inside a sentence is excepted, as in WCAG 2.5.8. For a card that is one link, the card counts.
- **Book a Call** floats over a page that scrolls, so it covers whatever comes by. Where there is room beside the page it
  stands there. Where there is none it stands on a solid bar across the bottom, like the top bar at the top: the page ends at
  the bar, and nothing shows half covered. The question about cookies stands above that bar on a phone, and in its place
  from `tablet` up.

Tests: `e2e/site/screen-sizes.spec.ts`. They read the pages from the sitemap, so a new page is checked without a new line.
