# The check on the live site after a release

Kyle, 2027-01-01: "smoke tests with claude in chrome are required for completion". So a release is done when this list is
seen on https://kyledilbeck.com in a real Chrome, and not before. `scripts/smoke.sh` only asks whether addresses answer.

## At four sizes

Phone 390 x 844, tablet 768 x 1024, desktop 1440 x 900, ultrawide 2560 x 1080. Reload after each change of size.

| # | Look at | Right when |
|---|---|---|
| 1 | `/portfolio/` | Opens at the top, on Featured, with the cards Kyle picked in his order |
| 2 | The buttons and the line under them | Featured, All, Client sites, My own work. The numbers match the cards of this release |
| 3 | All, then "Show more" until it is gone | Every card of this release is there, and nothing runs off the side |
| 4 | Each card that is **new or changed** | Name, label and words as Kyle approved them. Its clip plays and its Pause button stops it |
| 5 | The same cards, on desktop and ultrawide | Under the mouse the card turns to its back, and turns back when the mouse leaves |
| 6 | The same cards, on phone and tablet | The word "Details" shows without a mouse, and a tap opens the project at once |
| 7 | The dialog of each of them | Opens on the right project, the clip plays, Previous and Next work, Escape or the cross closes it |
| 8 | The page of each of them, `/portfolio/<slug>/` | The clip, "What it is", "What it shows", and "I can show it on request" for a private build |
| 9 | The top bar | On a phone the menu button opens the links. From tablet up the links stand in the bar |
| 10 | The browser's console | No error of ours, on the list and on each new page |

Once, at any size: the share picture `/portfolio/<slug>/share.jpg` of each new page shows that project and its name. `/share.jpg`
and `/portfolio/share.jpg` show the home page's and the portfolio's. The tab has the KD mark without a background.

## Do not

- Press Accept on the question about counting visits: the check would be counted as a visitor. Decline it.
- Book a call, or send anything.

## What to write down

The commit that `production` stands on, the day, and for each size either "all right" or the number of the row with what was
seen. A row that could not be looked at is named as not looked at. Real phones and Safari are not part of this list: say so.

## What each release adds to it

The pull request of a release names its new and changed cards, so that rows 2 to 8 can be filled in from it.

### The release after 2027-01-01

Each line stands for the rows above it names, and is looked at in all four sizes.

| Rows | Right when |
|---|---|
| 1 | Four featured cards in this order: Gatewright, Beak Mode, Pharos, XY Color Lab |
| 1 | Side by side: one on the phone, two on tablet and desktop, four on ultrawide with the middle two in line with the heading |
| 2 | Featured 4, All 9, Client sites 3, My own work 6. The line under them: "Featured: 4 of 9 projects" |
| 3 | All shows eight: the four, then Motion Lab, Juan Ruiz Sourcing, Mumbo Beatz, Bluon. "Show 1 more project" brings Open source |
| 4 | Five clips play, each once its card is on the screen: Gatewright, Beak Mode, Pharos, XY Color Lab, Motion Lab. Beak Mode's is twelve seconds long and ends in the dark blue night |
| 4 to 7 | New cards: Beak Mode and XY Color Lab |
| 8 | New pages: `/portfolio/beak-mode/` and `/portfolio/xy-color-lab/`, and the share picture of each |
| 8 | On `/portfolio/xy-color-lab/` Try it here puts the real app in the place of the clip, and a picture chosen there gives its colors. On a phone only Open full screen is there. Both the card and the page say that it is live, not "on request" |
