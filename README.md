# kyledilbeck.com

Source for Kyle Dilbeck's personal site, being rebuilt as code (Next.js static export) to replace the
current WordPress site.

Status: scaffold only. The live site is still WordPress and is not deployed from this repo.

## Branches

- `development`: default; work lands here by pull request.
- `production`: what is deployed.

## Smoke test

`scripts/smoke.sh` runs read-only HTTP checks against a deployed site.

```bash
scripts/smoke.sh                                   # live WordPress site
BASE=https://example.netlify.app MODE=static scripts/smoke.sh   # a build of this repo
```
