# kyledilbeck.com

Source for Kyle Dilbeck's personal site: Next.js (App Router) exported as static files, replacing the
current WordPress site.

Status: scaffold. The live site at kyledilbeck.com is still WordPress and is **not** deployed from this
repo. No custom domain or DNS record points at a build of this repo.

## Develop

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build      # writes the static site to out/
npm test           # checks the export in out/ (run after build)
```

Node 26 (`.nvmrc`; Node 24 or newer works).

## Layout

- `src/content/site.ts`: all wording (summary, roles, skills, projects). Edit content here.
- `src/app/`: routes `/`, `/contact/`, `/portfolio/` and the 404 page.
- `src/components/`: header, footer, section and experience list.
- `tests/export.test.mjs`: asserts the routes exist and that no age, phone number or unapproved role
  wording is published.
- `scripts/smoke.sh`: read-only HTTP checks against a deployed site.
- `netlify.toml`: build settings and security headers. Draft deploys send `X-Robots-Tag: noindex`.

## Branches

- `development`: default; work lands here by pull request.
- `production`: what is deployed.

## Smoke test

```bash
scripts/smoke.sh                                                    # live WordPress site
PREVIEW=1 MODE=static BASE=https://<draft>.netlify.app scripts/smoke.sh   # a draft deploy of this repo
```
