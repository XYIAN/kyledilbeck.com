# Cutover plan: from WordPress to this site

Status: **done on 23 December 2026 at 23:01 Pacific**, with Kyle's yes. kyledilbeck.com serves this site from HostGator. WordPress is
switched off behind it and stays as the fallback. The first deployed commit is `e5e4265`.

After the switch: smoke test 21 of 21; 29 more checks of old addresses, `www`, `http`, WordPress files and headers, all good; mail
records unchanged; every page, a card popup and the booking popup opened on a phone and a desktop size.

## Where things are

- `kyledilbeck.com` is this site, on HostGator, in `public_html/_site`. WordPress is beside it. DNS and mail are at HostGator too.
- The apex and `www` point to HostGator. `webmail`, `cpanel` and `ftp` are aliases of the apex. `mail` has its own record.
- The live site sends `Strict-Transport-Security` for a year: browsers that have been there refuse it without a valid certificate.

## Host: the two options compared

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

**Chosen: HostGator for the cutover, deployed from Kyle's Mac at first.** It is the only option with no DNS change,
no certificate gap and a rollback in seconds. The earlier plan leaned to Netlify; the certificate gap together with HSTS
changes that. Moving to Netlify later stays possible, and is easier when WordPress is no longer part of it.

## Old addresses

| WordPress address | After cutover |
|---|---|
| `/`, `/portfolio/`, `/contact/`, `/booking/`, `/meeting-confirmation/` | Same address, new page |
| `/robots.txt`, `/sitemap.xml` | Same address, new file |
| The two 2025 resume PDFs | 301 to the current resume release |
| `/sample-page/`, `/feed/`, `/comments/feed/` | 301 to `/` |
| `/wp-admin/`, `/wp-login.php` | 302 to `/`, so a browser does not remember it after a rollback |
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

`new.kyledilbeck.com` is a temporary copy at HostGator. It asks search engines to stay away, and the live site is not touched.
The rehearsal was done on 2026-12-23 (results at the end). The steps stay here as a list to reuse; only the last one is still open.

**Account change, only after Kyle's yes.** In cPanel, Domains, Create a New Domain:

| Field | Value |
|---|---|
| Domain | `new.kyledilbeck.com` |
| Share document root with `kyledilbeck.com` | **Off** |
| Document root | `new.kyledilbeck.com` (in the home folder, outside `public_html`) |

The same over SSH: `uapi SubDomain addsubdomain domain=new rootdomain=kyledilbeck.com dir=new.kyledilbeck.com`

HostGator then adds the DNS records for `new` and `www.new` itself, and AutoSSL issues a free certificate. No existing record
changes. Certificates are listed publicly, so the name can be found by anyone who looks for it.

**Then**

- [ ] The certificate is there: `curl -sI https://new.kyledilbeck.com` answers without an error.
- [ ] `npm run build`, then `scripts/hostgator.sh rehearsal upload` and `scripts/hostgator.sh rehearsal switch`.
- [ ] `PREVIEW=1 BASE=https://new.kyledilbeck.com scripts/smoke.sh`: no failures.
- [ ] Open every page, a tool popup, all four themes and the Calendly popup.
- [ ] Check every address in the table above, and that pages are not kept by HostGator's own cache.
- [ ] Practise `scripts/hostgator.sh rehearsal rollback`, then upload and switch again. Time it.
- [ ] The live site is unchanged: `scripts/smoke.sh`.
- [x] The subdomain stays, as a place to try changes (24 December 2026).

## Cutover day

- [x] Kyle has said yes on the day, and `development` is merged to `production`.
- [x] Full backup of the database, files and `.htaccess`, copied to the Mac. Smoke test of WordPress: 28 of 28.
- [x] Check out `production`, then `scripts/hostgator.sh live upload`. It builds, and refuses any other branch. Visitors see no change yet.
- [x] `CUTOVER_APPROVED=yes scripts/hostgator.sh live switch`. This is the switch. There is no server cache to purge.
- [x] `MODE=static scripts/smoke.sh`: no failures. Check the old addresses, `www`, `http`, mail and the booking popup.
- [x] If anything is wrong and not fixed in 30 minutes: roll back. (Not needed.)
- [x] Send the new sitemap in Google Search Console. Ownership is proved by `public/googlee6662c5af15409b8.html`: keep that file.

WordPress lets browsers keep a page for two hours, so a recent visitor may see the old page until then.

## Rollback

```bash
scripts/hostgator.sh live rollback
```

This puts back the `.htaccess` from before the switch. If the script cannot be used, copy the one in the backup to
`~/public_html/.htaccess`. Then run `MODE=wp scripts/smoke.sh`, 28 of 28. The backup from just before the switch is
`2026-12-23-pre-cutover`: `~/backups/` on the server and `~/Backups/kyledilbeck.com/` on Kyle's Mac.

**WordPress is the fallback, so it is kept good** (Kyle, 2026-12-23), before the cutover and until well after it:

- It stays in place with its database, and is not deleted without a separate decision, 90 days after the cutover at the earliest.
- While it is switched off it cannot update itself. Update core, plugins and theme once a month with WP-CLI over SSH, after a backup.
- **After any WP-CLI command, run `scripts/hostgator.sh live status`, and `live repair` if it says `CHANGED`.** WordPress, LiteSpeed Cache
  and HostGator's plugin write their rules into the same `.htaccess`. Rehearsed: the pages stay up, but missing pages answer 500.
- **`CHANGED` can also appear when nobody touched WordPress.** It did on 31 December 2026. The edited file was replaced by the
  next switch before anyone compared it, so the cause is not proven. WordPress had left no trace of running since 24 December.
  Most likely it was HostGator's cPanel, which writes a block marked `cPanel-generated handler` for a site with its own PHP
  version; the server's PHP configuration had been rewritten the night before. That block should do no harm here, because no page goes
  through PHP. If it is cPanel, it will come back after some server updates. Compare first (the command is in the README), then
  `live repair`, or the next switch, puts our file back.
- The staging copy in `public_html/staging/` has its own `.htaccess`, so it stays reachable: checked after the switch, home page and login.
- Changes to the text (jobs, contact details) go to WordPress too, for as long as it is the fallback.

## What has been tested

On this Mac, with Apache 2.4 and the `.htaccess` above (only the host name and the HTTPS rule changed for the test): all pages, the
404 page, every redirect in the table, headers, caching, and no reachable WordPress file. `scripts/hostgator.sh` against a stand-in
for the server: upload, switch, second deploy and rollback for both sites, the same `.htaccess` back byte for byte, and a refusal
without a build, an upload, a clean checkout, the folder or Kyle's approval.

On HostGator, at `new.kyledilbeck.com`, 2026-12-23: smoke test 19 of 19. Then, with the live site's own `.htaccess` and a small PHP page
standing in for WordPress: the switch and the rollback each took under a second, the new pages showed at once (no server page cache),
the old `.htaccess` came back byte for byte, and PHP answered again. `repair` undid rules added the way the WordPress plugins do.

Not tested: a rollback to WordPress itself, with its database. The switch does not touch the database or any WordPress file.
