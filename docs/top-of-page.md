# A link shows the top of the page

Kyle, 2026-12-31: "also make sure the portfolio link and page always goes to the top of the page when navigating to it".

## What a visitor sees

1. **A link to a page shows its top,** from wherever the visitor was: scroll position 0, at once, on every page and at every size.
2. **The link of the page you are on** goes to the top as well.
3. **A link to a part of a page** (`/#skills`) still goes to that part.
4. **Back and Forward return to where you were.** That is what browsers do, and what someone expects who opens a project and
   comes back to the list. So the rule is for links only.

## Why it went wrong

- The site scrolls smoothly (`scroll-behavior: smooth`). Until version 16 Next.js switched that off while a page changed. Now it
  does so only with `data-scroll-behavior="smooth"` on `<html>`. Without it, Next.js asks for the top, sees at once that the page
  is not there yet, and scrolls to the start of the content instead, which is not the top.
- When the start of the new page is already on the screen, Next.js does not scroll at all. A page that was scrolled a little
  stays scrolled a little.

It was not the browser's memory of the position, a `#` in the address, the focus, or the buttons that pick the projects.

## How it is mended

- `data-scroll-behavior="smooth"` on `<html>` (`src/app/layout.tsx`).
- `src/components/TopOfPage.tsx` sends a page that changed through a link to 0. It leaves Back, Forward and addresses with a `#`
  alone.

Tests: `e2e/site/top-of-page.spec.ts`.
