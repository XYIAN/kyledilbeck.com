# Styles and themes

Follows xy-standards `user-interface/theming-and-styling.md`: **base owns size, the theme owns colour,
components own layout.** No colour is ever written in a component.

## Where to change what

| To change | Edit |
|---|---|
| Text sizes, spacing, rounding, control sizes, page width, speed of motion | `base/_tokens.scss` |
| The names of the breakpoints | `_screens.scss`, explained in [docs/screen-sizes.md](../../docs/screen-sizes.md) |
| The look of buttons, cards, chips, header, timeline | `base/_components.scss` |
| Glow, frames, portfolio pictures | `base/_light.scss` |
| Anything that moves | `base/_motion.scss`; the stars behind dialogs are in [`src/warp`](../warp/README.md) |
| The colours of one theme | its file in `themes/palettes/` |
| Which themes exist, and which are the defaults | `themes/_registry.scss` |
| A new kind of colour, for every theme at once | `themes/_derive.scss` |
| Placement on a page (grid, flex) | the TSX file; Tailwind is used for this only, except in its own popup (`TryCss.tsx`) |

## Themes

| Id | Look | Used |
|---|---|---|
| `blue-dark` | Near-black navy, light blue accents | Default for dark systems |
| `blue-light` | White, mid and dark blue | Default for light systems |
| `gold-dark`, `gold-light` | Gold on warm black, gold on cream | The button in the footer |
| `terminal` | Green on black, in the code font | Hidden: `src/components/EasterEgg.tsx` |

**How a theme is chosen**

1. A visitor who has not chosen gets the default for their system setting, live if they change it.
2. The sun or moon button in the top bar switches dark and light; the button in the footer switches blue and
   gold (why: [docs/gold-themes.md](../../docs/gold-themes.md)). Each sets
   `<html data-theme="...">` and stores the id in `localStorage` under `theme`.
3. On the next page a small script in `<head>` (`src/lib/theme.ts`) sets it again before anything is
   painted, so there is no flash. `scripts/csp.mjs` adds its hash to the security policy at build time.

**Calendly** (the badge, its popup and the scheduler on the Booking page) takes the theme's colours too.
It cannot read our tokens, so `src/lib/calendly.ts` hands it the hex values, and makes the badge again
when the theme changes. A scheduler already open on the page keeps its colours until the page is
reloaded, so nobody loses a half-filled booking.

## Add a theme

1. Copy a file in `themes/palettes/` and change its colours. All eleven entries are required.
2. Add two lines to `themes/_registry.scss`: the `@use` and the id. **An id never changes once it is
   live**, because visitors' browsers remember it.
3. Run `npm run build && npm test`.
4. Look at it: in the browser console, `document.documentElement.dataset.theme = "your-id"`.

To make it a default, change the two `$default-*` lines in the registry and the pairs in
`src/lib/theme.ts`. A test fails if the two disagree. Offering a third colour needs a menu in place of
the footer button.

## Contrast every theme must meet

`tests/theme.test.mjs` checks these for every registered theme:

| Pair | At least |
|---|---|
| Main, secondary and accent text on the page and on cards | 4.5:1 |
| Main and secondary text on the accent panel | 4.5:1 |
| Button text on its button, also on hover | 4.5:1 |
| Header text and accent on the header | 4.5:1 |
| Focus ring on the page | 3:1 |
| Card against page, so cards stay visible | 1.1:1 |

It also fails on a colour outside `themes/palettes/`, an inline style, an undefined token, or a palette
file that is not registered. Axe runs on every page in both default themes, and on every page in both gold ones (`npm run e2e`).

## Motion

Only `transform` and `opacity` move, and nothing loops. All of it sits inside
`:root[data-motion="on"]`, so other visitors get the finished, still page. `src/lib/motion.ts` sets that attribute before
the first paint, from the choice made in the footer or else from `prefers-reduced-motion`. Without JavaScript nothing moves.
