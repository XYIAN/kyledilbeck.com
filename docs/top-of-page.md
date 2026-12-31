# A link shows the top of the page

Kyle, 2026-12-31: "also make sure the portfolio link and page always goes to the top of the page when navigating to it".

## What a visitor sees

1. **A link to a page shows its top,** from wherever the visitor was: scroll position 0, at once, on every page and at every size.
2. **The link of the page you are on** goes to the top as well.
3. **A link to a part of a page** (`/#skills`) still goes to that part.
4. **Back and Forward return to where you were.** That is what browsers do, and what someone expects who opens a project and
   comes back to the list. So the rule is for links only.

## Why it went wrong

Two faults, measured at all four sizes:

1. **From the very top of Home, Portfolio slid far down:** 2282 pixels on a phone, 1374 on a tablet, 1521 on wider screens, and
   only with motion on. The site scrolls smoothly (`scroll-behavior: smooth`). Until version 16 Next.js switched that off while
   a page changed. Now it does so only with `data-scroll-behavior="smooth"` on `<html>`. Without it, Next.js asks the parts of
   the new page to come into view, the last one first, and as smooth movements these requests get in each other's way.
2. **On Portfolio its own link did nothing,** with motion on or off. The address does not change, so Next.js does not scroll.

It was not the browser's memory of the position, a `#` in the address, the focus, or the buttons that pick the projects.

## How it is mended

1. `data-scroll-behavior="smooth"` on `<html>` (`src/app/layout.tsx`). A link inside a page still scrolls smoothly.
2. `src/components/TopOfPage.tsx`: a press on a link to the page you are on goes to the top.

Tests: `e2e/site/top-of-page.spec.ts`. They press at a place on the screen, because Playwright's own `click()` scrolls the page
before it presses a link in the top bar.
