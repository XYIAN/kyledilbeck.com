# Counting visits

Google Analytics counts a visit only after the visitor has said yes (Kyle, 2026-12-29: "small bottom banner like other
popular sites do").

## What a visitor sees

- A small banner at the bottom, once the page has loaded. It says what is counted and by whom, and has two buttons of
  the same size and look: Decline and Accept. "Privacy" after the text leads to the privacy page. The page stays usable, nothing is dimmed.
- Until Accept, nothing is asked of Google: no script, no cookie, no request. Cookies from the time before this
  question are deleted.
- The choice is remembered in the browser (`localStorage`, `count-visits`), so the banner comes once.
  A browser that stores nothing asks again on every load.
- "Cookie choice" in the footer brings the banner back. Declining there deletes Google's cookies and loads the
  page again without its script, because Google documents its off switch only for pages where the script has not started.
- The newest choice holds in every open tab, and on a page that comes back with the Back button.
- Where nothing would be counted anyway, nothing is asked: on any address but the live one, for browsers that send
  Global Privacy Control, and for those that ask to save data. The footer button is not there either.

## How it behaves

- It is a region named "Cookie choice", early in the page, so the keyboard and a screen reader reach it soon. It does
  not take the focus when it appears by itself. Opened from the footer it does, and gives it back.
- On a phone it is a card above the floating Book a Call. On wider screens it is a slim bar along the bottom that
  leaves room for it, and does not cover the buttons at the top of the home page. With very large text only
  its words scroll: both buttons stay in view. The footer gets room below it, so that nothing stays hidden behind the banner. (With text at 200% on the smallest phone the
  header hides the footer buttons, with or without a banner: issue #111.)
- It slides in once; with motion off it is simply there.

Code: `src/lib/analytics.ts`, `src/components/Consent.tsx`, `src/components/CookieButton.tsx`. Tests:
`e2e/site/analytics.spec.ts`, which serves the build at the live address inside the test only.

This covers Google Analytics only. Calendly's Book a Call is a service of its own and is not changed by the choice.
