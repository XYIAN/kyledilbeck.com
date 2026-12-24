# Cutover plan: from WordPress to this site

Status: **proposal** (2026-12-23). Nothing here has been done on the live site. Kyle chooses the host and the date.

## Where things are

- `kyledilbeck.com` is WordPress on HostGator. DNS and mail are at HostGator too.
- The apex and `www` point to HostGator. `webmail`, `cpanel` and `ftp` are aliases of the apex. `mail` has its own record.
- The live site sends `Strict-Transport-Security` for a year: browsers that have been there refuse it without a valid certificate.

## Host: two options

| | HostGator, same server | Netlify |
|---|---|---|
| How the switch works | The new site is uploaded to a folder beside WordPress; one `.htaccess` file sends visitors there | The domain's DNS moves to Netlify |
| DNS changes | None | Apex `A` to `75.2.60.5`, `www` `CNAME` to the site's `netlify.app` name, and `webmail`, `cpanel` and `ftp` changed to their own `A` records |
| Certificate | Already there | Issued after DNS has moved. Until then visitors see a security error, and HSTS leaves them no way past it |
| Mail | Not touched | Keeps working if the `mail` and `MX` records stay |
| Rollback | Put the old `.htaccess` back: seconds | Point DNS back: up to a day for some visitors |
| Later deploys and rollback | Upload to a new folder, then swap; keep the last folder | One click between deploys |
| Speed far from the server | One server in the US | Worldwide network |
| Cost | Nothing extra; the plan is needed for DNS and mail either way | Free plan: 300 credits a month for the account. A production deploy is 15, a GB of traffic is 20 |
| Build minutes | GitHub Actions: 2,000 a month free while the repo is private (estimate), free once it is public | None if the finished `out/` folder is uploaded |
| New secret needed | An SSH key in GitHub, only if Actions deploys. A deploy from Kyle's Mac needs none | A Netlify token in GitHub, only if Actions deploys |

Not confirmed: what Netlify's Free plan does at the credit limit, and which Netlify plan the account has.

**Recommendation: HostGator for the cutover, deployed from Kyle's Mac at first.** It is the only option with no DNS change,
no certificate gap and a rollback in seconds. The earlier plan leaned to Netlify; the certificate gap together with HSTS
changes that. Moving to Netlify later stays possible, and is easier when WordPress is no longer part of it.

## Old addresses

| WordPress address | After cutover |
|---|---|
| `/`, `/portfolio/`, `/contact/`, `/booking/`, `/meeting-confirmation/` | Same address, new page |
| `/robots.txt`, `/sitemap.xml` | Same address, new file |
| The two 2025 resume PDFs | 301 to the current resume release |
| `/sample-page/`, `/feed/`, `/comments/feed/`, `/wp-admin/`, `/wp-login.php` | 301 to `/` |
| Other files in `/wp-content/uploads/` | 404 |

HostGator: [cutover-hostgator.htaccess](cutover-hostgator.htaccess), with the same headers as `public/_headers`. Netlify: `public/_redirects`.

## noindex

- HostGator: nothing to remove; the `.htaccess` never sends it.
- Netlify: delete the `X-Robots-Tag: noindex` line from `public/_headers`, and update the test that expects it.
- `/meeting-confirmation/` keeps its own `noindex` in the page on both.

## Calendly

The booking address does not change. After a booking, Calendly sends visitors to `kyledilbeck.com/meeting-confirmation/`, which
exists on both sites. Check the badge, the popup and the scheduler after the switch, because the security policy applies there
for the first time.

## Rehearsal (HostGator)

Each step on the server needs Kyle's yes.

- [ ] Create `new.kyledilbeck.com` in cPanel with its own empty folder, and wait for its certificate.
- [ ] Upload `out/` to `_site/` in that folder, and the `.htaccess` with the host name changed and a `noindex` header added.
- [ ] `MODE=static PREVIEW=1 BASE=https://new.kyledilbeck.com scripts/smoke.sh`: no failures.
- [ ] Open every page, a tool popup, both themes and the Calendly popup.
- [ ] Check every address in the table above.
- [ ] Practise the rollback: swap the `.htaccess` files both ways and time it.
- [ ] Delete the subdomain.

## Cutover day

- [ ] Kyle has approved the date, and `development` is merged to `production`.
- [ ] Full backup of the database, files and `.htaccess`, copied to the Mac. Smoke test of WordPress: 28 of 28.
- [ ] Build `production`. Upload `out/` to `~/public_html/_site/`. Visitors see no change yet.
- [ ] Purge the WordPress cache, then swap the `.htaccess`. This is the switch.
- [ ] `MODE=static scripts/smoke.sh`: no failures. Check the old addresses, `www`, `http`, mail and the booking popup.
- [ ] If anything is wrong and not fixed in 15 minutes: roll back.
- [ ] Send the new sitemap in Google Search Console.

## Rollback

```bash
cp ~/backups/<cutover folder>/htaccess-wordpress ~/public_html/.htaccess
```

WordPress stays in place, untouched and out of reach, so this brings it back as it was. Run the WordPress smoke test afterwards.
Keep WordPress and its database for 90 days; deleting them is a separate decision. WordPress cannot update itself while it is
switched off, so update it right after a rollback.

## What has been tested

On this Mac, with Apache 2.4 and the `.htaccess` above (only the host name changed for the test): all pages, the 404 page, every
redirect in the table, headers, long caching for built files, no reachable WordPress file, and the swap in both directions.
Not tested: HostGator's own server, and anything on Netlify beyond the earlier draft deploys.
