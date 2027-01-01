# kyledilbeck.com

Source for Kyle Dilbeck's personal site: Next.js (App Router) exported as static files.

Status: **live at [kyledilbeck.com](https://kyledilbeck.com)** since 23 December 2026, served by HostGator from the `production`
branch. The WordPress site it replaced stays on the server, switched off, as the fallback.

## Develop

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build      # writes the static site to out/
npm test           # checks the export in out/ and the theme rules (run after build)
npm run e2e        # browser tests with axe, against out/ (run after build)
npm run preview    # serves out/ to look at the finished site
```

Node 26 (`nvm use` reads `.nvmrc`; Node 24 or newer works). The first browser-test run needs
`npx playwright install chromium`. CI runs the same steps on every pull request.

## Layout

- `src/content/site.ts`: all wording (summary, roles, skills). Edit content here.
- `src/content/projects.ts`: the portfolio cards and their order. Design: [docs/portfolio-plan.md](docs/portfolio-plan.md). What a press on one opens: [docs/card-dialog.md](docs/card-dialog.md).
- `src/app/portfolio/[slug]/`: a page per project. Design: [docs/project-pages.md](docs/project-pages.md).
- After a release: what must be seen on the live site, at four sizes: [docs/live-check.md](docs/live-check.md).
- A link shows the top of the page it opens; Back returns to where you were. Design: [docs/top-of-page.md](docs/top-of-page.md).
- `src/content/tools.ts`: where each tool was used, for the popups. Design: [docs/tool-popups.md](docs/tool-popups.md).
- `src/app/`: routes `/`, `/contact/`, `/portfolio/` and the 404 page.
- `content/samples/`: the code samples in the tool popups, one real file each. Not part of the site's own code.
- `src/components/`: header, theme button, sections, experience list, Calendly badge and scheduler.
- `src/styles/`: base (sizes) and themes (colours). **[How themes work and how to add one](src/styles/README.md).**
- `src/components/SiteMenu.tsx`: the menu on a phone. Design: [docs/menu-button.md](docs/menu-button.md).
- `docs/screen-sizes.md`: the breakpoints, and what is tested on a phone, a tablet, a desktop and an ultrawide screen.
- `src/lib/`: page metadata, Calendly loading, theme switching.
- `tests/`: checks on the built files: routes, privacy (no age or phone number), wording, headers, theme contrast.
- `e2e/`: Playwright tests: accessibility in both themes, booking, theme switching, motion, security headers.
- `scripts/csp.mjs`: runs after the build and writes each page's Content Security Policy.
- `scripts/github-facts.mjs`: refreshes the public GitHub figures in "Check my work". Run it before a deploy, after `site-facts.mjs`.
- `scripts/site-facts.mjs`: takes the test counts from CI, runs Lighthouse, and writes every figure on `/built/`. Run it before a deploy, against a copy that is already online (see Deploy).
- `scripts/smoke.sh`: read-only HTTP checks against a deployed site.
- `CHANGELOG.md`: what a visitor sees change. Each pull request adds its line under "Unreleased".
- `scripts/hostgator.sh`: deploy and rollback. [docs/cutover-plan.md](docs/cutover-plan.md): how the switch was done, and how to go back to WordPress.
- `docs/cutover-hostgator.htaccess`: the live site's redirects and headers.
- `netlify.toml` and `public/_headers`: only for a build on Netlify, which is not used today. It asks search engines to stay away.

## Branches

- `development`: default; work lands here by pull request.
- `production`: what `kyledilbeck.com` serves. It only changes through a pull request from `development`, after Kyle's yes;
  `scripts/hostgator.sh live upload` refuses to build anything else.

## Deploy

Only after Kyle's yes.

**1. Rehearse and refresh the figures,** from a clean checkout of `development` whose newest check on GitHub has passed
(otherwise `/built/` would say "Failed"):

```bash
npm ci && npm run build
scripts/hostgator.sh rehearsal upload
scripts/hostgator.sh rehearsal switch                              # new.kyledilbeck.com, not the live site
PREVIEW=1 BASE=https://new.kyledilbeck.com scripts/smoke.sh        # no failures
node scripts/site-facts.mjs https://new.kyledilbeck.com            # first: it refuses uncommitted changes
node scripts/github-facts.mjs
```

Look at the rehearsal copy: a live upload lands where no browser can open it. The question about counting visits shows
only on the live address. Bring both changed JSON files into `development` by pull request, then open the pull request
from `development` into `production`.

To hold something back, start a release branch at the last commit of `development` that may go out, and open the pull request
into `production` from there. Give that branch at least one commit of its own. GitHub cancels the check of a commit on
`development` when the next one is merged soon after, and that cancelled `build` blocks the release even when a newer `build`
on the same commit has passed (pull request 139, 31 December 2026).

**2. Go live,** from a clean checkout of `production`:

```bash
scripts/hostgator.sh live upload                        # builds and uploads; visitors see no change
scripts/hostgator.sh live status                        # what is served, what is waiting, and whether .htaccess was edited
CUTOVER_APPROVED=yes scripts/hostgator.sh live switch   # serves it
scripts/smoke.sh                                        # no failures
```

The upload and the switch can be hours apart: the upload waits on the server. Each upload replaces the one before it, so two
releases on one day are two full rounds: upload, status, switch, smoke test.

If `status` says `CHANGED`, look at the difference before the switch, because the switch overwrites it:

```bash
ssh kd-hostgator 'diff ~/kd-builds/live/htaccess ~/public_html/.htaccess'
```

What may have edited it is in [docs/cutover-plan.md](docs/cutover-plan.md#rollback).

`scripts/hostgator.sh live rollback` goes back to **WordPress**, not to the previous build. To undo one deploy, revert it on
`production` and deploy again.

## Planning

Work is planned as issues on [the board for both sites](https://github.com/users/XYIAN/projects/9), following
`planning/planning-and-triage.md` in the private `XYIAN/xy-standards` repo. The templates in `.github/` have its shape.

## Smoke test

```bash
scripts/smoke.sh                                                  # the live site
PREVIEW=1 BASE=https://new.kyledilbeck.com scripts/smoke.sh       # the rehearsal copy
MODE=wp scripts/smoke.sh                                          # WordPress, after a rollback
```
