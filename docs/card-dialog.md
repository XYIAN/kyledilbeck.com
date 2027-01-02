# A project card opens

Kyle, 2026-12-31, on what a press on a project card does: "optionC + some type of indicator to click for more details".
Option C: "On desktop, hover or keyboard focus flips the card to a short summary; a click or tap opens the full dialog.
Phones go straight to the dialog."

## The indicator

Every card says "Details" beside an icon with two arrows that point apart, at the lower right of its words. It is there at
rest, at every size. The icon moves once when the card first comes into view. The back of a card says "Click for details".

## The flip (`src/components/CardTurn.tsx`)

- **Who gets it:** a mouse over the words of a card (over all of it where there is no clip), or the keyboard on its link. A finger never turns a card.
- **What is on the back:** the name, `back` (one or two short sentences, up to 110 characters) and "Click for details".
- **It turns back** when the mouse or the focus leaves, and on Escape. After Escape it stays on its front until then.
- **Not over a clip:** there a card shows its front, and a turned one turns back as the mouse gets there. Otherwise nobody could
  reach its Pause button. Where the mouse is decides, not the element under it: a card leans toward the mouse, and the half that
  leans away lies behind `.work-turn`, which then took the mouse, turned the card and covered the button (live on 2027-01-01).
  For the same reason `.work-turn` itself takes no mouse; its two sides do.
- **It is an extra.** Screen readers skip the back, and everything on it is in the dialog too.
- **Motion off:** the back is there at once, nothing turns.
- **The side turned away is hidden** by the stylesheet, not only by `backface-visibility`: WebKit 27 painted it, mirrored.

## The dialog (`src/components/ProjectDialog.tsx`)

It opens on a click, a tap or Enter, on the stars. A phone gets the full screen, wider screens a box. From top to bottom:

1. The label, the name and the Close button.
2. The pictures: the clip or the still first, then `pictures`.
3. The sentence of the card, `back`, and what the project's own page says (`page.about`, `page.shows`).
4. Links: its page here, the live site, its public code. A build nobody can open says so.
5. Previous and next, through the cards that show at that moment. The same buttons as in the tool popups (`WalkButton.tsx`).

- **It closes** with Close, Escape, a press outside it, and the browser's Back button. The focus returns to the card
  that was pressed, also after Previous or Next, and the page does not move.
- **The address does not change.** A project's own page is the address to share.
- **The card grows into the dialog.** With motion off it is there at once.
- **The card stays a link** to the project's page or site. So it works without JavaScript, and Ctrl or ⌘ with a click opens
  a new tab.
- A project with little to say still opens, with what it has.

## The pictures (`src/components/Carousel.tsx`)

- The picture leaves room for its buttons and the first words, so the dialog is narrower in a lower window.
- A row that a finger swipes. With a mouse: two arrow buttons. With the keyboard: the arrow keys, while the focus is on it.
- "Picture 2 of 3" stands under it and is said to a screen reader. With one picture there are no buttons and no count.
- Each picture is 16:9 in a box that is there before the picture is, so nothing jumps. A picture is fetched when it comes near.
- The arrow keys never go to another project, so nobody leaves one by accident.

## What a card needs

| Field in `src/content/projects.ts` | What | Without it |
|---|---|---|
| `back` | One or two short sentences, up to 110 characters | Required |
| `pictures` | More pictures: a file in `public/images/projects/`, 960 x 540, at most 60,000 bytes, and its `alt` | The dialog shows the picture of the card |
| `page` | The words of its own page | The dialog has the two short texts and the links |

All of it is public as soon as it is pushed, and each text and picture needs Kyle's yes.

Tests: `tests/projects.test.mjs`, `e2e/site/card-dialog.spec.ts`.
