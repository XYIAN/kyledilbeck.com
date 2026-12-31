# A link shows the top of the page

Kyle, 2026-12-31: "also make sure the portfolio link and page always goes to the top of the page when navigating to it".

## What a visitor sees

1. **A link to a page shows its top,** from wherever the visitor was: scroll position 0, at once, on every page and at every size.
2. **The link of the page you are on** goes to the top as well.
3. **A link to a part of a page** (`/#skills`) still goes to that part.
4. **Back and Forward return to where you were.** That is what browsers do, and what someone expects who opens a project and
   comes back to the list. So the rule is for links only.

## Why it went wrong

The site scrolls smoothly (`scroll-behavior: smooth`). Until version 16 Next.js switched that off while a page changed. Now it
does so only with `data-scroll-behavior="smooth"` on `<html>`. Without it, Next.js asks for the top, sees at once that the page is
not there yet, and then asks the parts of the new page to come into view, the last one first. Those smooth movements get in each
other's way. In the tests Portfolio ended 2311 pixels down on a phone and 1521 on a desktop, after a press from 30 pixels down.
With motion off the same press ended at the top.

It was not the browser's memory of the position, a `#` in the address, the focus, or the buttons that pick the projects.

## How it is mended

`data-scroll-behavior="smooth"` on `<html>` (`src/app/layout.tsx`). A link inside a page still scrolls smoothly.

Known and left as it is: Back can stop short of a place far down a long page. Before this change, 1200 on Home came back as 834.

Tests: `e2e/site/top-of-page.spec.ts`.
