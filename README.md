# kyledilbeck.com

Source for Kyle Dilbeck's personal site: Next.js (App Router) exported as static files, replacing the
current WordPress site.

Status: built, not deployed. The live site at kyledilbeck.com is still WordPress and is **not** deployed from this
repo. No custom domain or DNS record points at a build of this repo.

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

- `src/content/site.ts`: all wording (summary, roles, skills, projects). Edit content here.
- `src/content/tools.ts`: where each tool was used, for the popups. Design: [docs/tool-popups.md](docs/tool-popups.md).
- `src/app/`: routes `/`, `/contact/`, `/portfolio/` and the 404 page.
- `content/samples/`: the code samples in the tool popups, one real file each. Not part of the site's own code.
- `src/components/`: header, theme button, sections, experience list, Calendly badge and scheduler.
- `src/styles/`: base (sizes) and themes (colours). **[How themes work and how to add one](src/styles/README.md).**
- `src/lib/`: page metadata, Calendly loading, theme switching.
- `tests/`: checks on the built files: routes, privacy (no age or phone number), wording, headers, theme contrast.
- `e2e/`: Playwright tests: accessibility in both themes, booking, theme switching, motion, security headers.
- `scripts/csp.mjs`: runs after the build and writes each page's Content Security Policy.
- `scripts/github-facts.mjs`: refreshes the public GitHub figures in "Check my work". Run it before a deploy.
- `scripts/site-facts.mjs`: takes the test counts from CI, runs Lighthouse, and writes every figure on `/built/`. Run it before a deploy.
- `scripts/smoke.sh`: read-only HTTP checks against a deployed site.
- [docs/cutover-plan.md](docs/cutover-plan.md): HostGator rehearsal, cutover and rollback, done with `scripts/hostgator.sh`.
- `netlify.toml`: build settings. `public/_headers`: security headers, with `noindex` until cutover.

## Branches

- `development`: default; work lands here by pull request.
- `production`: what `kyledilbeck.com` serves. It only changes through a pull request from `development`, after Kyle's yes;
  `scripts/hostgator.sh live upload` refuses to build anything else.

## Planning

Work is planned as issues on [the board for both sites](https://github.com/users/XYIAN/projects/9), following
`planning/planning-and-triage.md` in the private `XYIAN/xy-standards` repo. The templates in `.github/` have its shape.

## Smoke test

```bash
scripts/smoke.sh                                                    # live WordPress site
PREVIEW=1 MODE=static BASE=https://<draft>.netlify.app scripts/smoke.sh   # a draft deploy of this repo
```
