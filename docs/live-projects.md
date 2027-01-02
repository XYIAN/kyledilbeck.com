# A live project on its page

Kyle, 2027-01-01, on how a live project shows: "Embedded, plus 'Open full screen' (Recommended)". XY Color Lab is the first.
Motion Lab, Pharos and Ophion follow as each goes online. Games stay on the play portal.

## What a visitor sees on `/portfolio/<slug>/`

1. The clip, as on every project page. Below it **Try it here** and **Open full screen**, and a sentence that names the address
   the app comes from.
2. Try it here puts the app in the place of the clip. Nothing is asked from that address before the press.
3. Open full screen is a plain link that opens the app in a new tab.

- **On a phone there is no frame,** only Open full screen: an app inside a page that scrolls catches the finger. From `tablet`
  up both are there ([screen-sizes.md](screen-sizes.md)).
- **Without JavaScript** only the link is there.
- The card on the portfolio page keeps its clip. It says "Live, try it on its page" in place of "Private build, shown on
  request".

## The data

`live` in the `page` of a project, in `src/content/projects.ts`. It sits there because the frame needs the page.

| Field | What | Rule |
|---|---|---|
| `url` | The app's own address | `https`, and only an address of ours. Not before the app is live and passed its check |
| `title` | The name of the frame, which a screen reader says | Names the project |
| `height` | The height it needs, in pixels | 400 to 1000. A low window gets less: at most 85 percent of its height |

## What the app may do

- **Framing:** `scripts/csp.mjs` writes `frame-src` from the same data: Calendly and the listed addresses, nothing else. Every
  page carries the list, because a visitor who comes from another page of this site keeps the policy of the first one.
- **The app has to allow it too:** its own `frame-ancestors` names `https://kyledilbeck.com`, and it sends no `X-Frame-Options`.
- **Sandbox:** scripts, its own storage, forms and new tabs. It cannot move this page to another address.
- **Not told who asks:** the frame sends no referrer.
- **Privacy page:** "Trying a project" says all this in plain words ([privacy-page.md](privacy-page.md)).

## Before a release: the real app in the frame

The tests use a stand-in, because no test leaves the computer. On `localhost` the real app refuses the frame, and that is right:
it names `https://kyledilbeck.com` only. So look at it once by hand, with the local build served under that address inside a test
browser (Playwright's `page.route`), and press Try it here. After the release look at the live page again.

Also see what the app keeps in the browser and which addresses it asks: the privacy page has to match. XY Color Lab keeps the
colors it found and the chosen theme and motion, sets no cookie, and asks no other address (2027-01-01).

## Keyboard and screen readers

After the press the focus goes to the region around the app. The next stop is "Skip the app", then the app itself.

Code: `src/components/LiveProject.tsx`. Tests: `tests/live-projects.test.mjs`, `e2e/site/live-projects.spec.ts`.
