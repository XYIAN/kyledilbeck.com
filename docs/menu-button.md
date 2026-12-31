# The menu button on a phone

Kyle, 2026-12-31: "we might want to make a hamburger menu for mobile vs the top nav". Component: `src/components/SiteMenu.tsx`.

Below `tablet` ([screen-sizes.md](screen-sizes.md)) the links in the top bar make way for a button with three lines at the
right end. The top bar is then one row instead of two. From `tablet` up nothing changes.

## What it does

1. **A press opens the menu.** It hangs from the top edge: Kyle's name, an X in the place of the button, and the four links,
   one under the other in large type. The three lines turn into the X.
2. **It closes** with the X, with Escape, with a press outside it, and when a link is chosen. A window that grows to `tablet`
   closes it too.
3. **The focus** goes into the menu, stays there while it is open, and returns to the button. After a link it goes with the page.
4. **The page behind it** does not scroll and cannot be reached.

## How it is built

- **The site's own popup:** a native `<dialog>` with the classes `popup` and `palette`, like the quick menu. The browser keeps
  the focus inside, closes it on Escape and makes the page behind it inert. The stars behind popups come with it.
- **Names for a screen reader:** the button is "Menu", with `aria-expanded` and `aria-haspopup="dialog"`. The X is "Close menu".
- **One list of links** (`src/content/nav.ts`), for the top bar and the menu.
- **Motion off means still:** the menu and the X are there at once.
- **Without JavaScript** there is no button, and the links stay in the top bar as before.

Tests: `e2e/site/menu.spec.ts`, and `e2e/site/screen-sizes.spec.ts` for the form at each size.
