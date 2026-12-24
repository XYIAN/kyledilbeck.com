#!/usr/bin/env bash
# Puts the built site (out/) on HostGator. Plan and checklist: docs/cutover-plan.md.
#
#   scripts/hostgator.sh rehearsal upload     # copy out/ next to the current files; visitors see no change
#   scripts/hostgator.sh rehearsal switch     # serve it
#   scripts/hostgator.sh rehearsal rollback   # put back the .htaccess from before the switch
#   scripts/hostgator.sh rehearsal status     # what is served, and whether something changed the .htaccess
#   scripts/hostgator.sh rehearsal repair     # put the new site's .htaccess back, after WordPress maintenance
#
# "live" instead of "rehearsal" is kyledilbeck.com itself. Switching it also needs CUTOVER_APPROVED=yes, set only
# after Kyle has approved the date. Builds that are waiting or replaced stay in ~/kd-builds/, where no visitor can open
# them. This script never creates a domain, touches DNS, or deletes WordPress.
set -euo pipefail
cd "$(dirname "$0")/.."

site="${1:-}"; action="${2:-}"
case "$site" in
  rehearsal) host="new.kyledilbeck.com"; root="new.kyledilbeck.com" ;;
  live)      host="kyledilbeck.com";     root="public_html" ;;
  *) sed -n '2,13p' "$0"; exit 2 ;;
esac
server="${HOSTGATOR_SSH:-kd-hostgator}"
store="kd-builds/$site"
stop() { echo "STOP: $*" >&2; exit 1; }

# One connection for the whole run: HostGator refuses SSH when several open close together. Each step has a time
# limit, because a dead connection otherwise waits forever.
limit() { perl -e 'alarm shift; exec @ARGV or exit 127' "$@"; }
socket="$(mktemp -d /tmp/kd-ssh.XXXXXX)/s"
ssh_by="ssh -o BatchMode=yes -o ControlMaster=no -S $socket"
trap '$ssh_by -O exit "$server" 2>/dev/null || true; rm -rf "${socket%/s}"' EXIT
connect() {
  local pause
  for pause in ${SSH_PAUSES:-0 60 150 150}; do
    [ "$pause" = 0 ] || { echo "no connection yet, next try in $pause seconds" >&2; sleep "$pause"; }
    if limit "${SSH_LIMIT:-45}" ssh -f -N -M -S "$socket" -o BatchMode=yes -o ConnectTimeout=20 \
      -o ServerAliveInterval=10 -o ServerAliveCountMax=3 "$server" </dev/null >/dev/null; then return; fi
  done
  stop "no connection to the server; nothing was changed in this step"
}
# Runs the script on standard input in the site's folder on the server.
remote() { { echo "set -eu; cd ~/'$root' 2>/dev/null || { echo 'STOP: no folder ~/$root on the server' >&2; exit 1; }; b=~/'$store'; mkdir -p \"\$b\""; cat; } | limit 90 $ssh_by "$server" bash -s; }

case "$action" in
  upload)
    [ -z "$(git status --porcelain)" ] || stop "uncommitted changes; build from a clean checkout"
    # The live site is always the production branch, built here and now, so an old build cannot slip in.
    if [ "$site" = live ]; then
      git fetch -q origin production
      [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] || stop "the live site is built from the production branch only"
      npm run build >/dev/null || stop "the build failed"
    fi
    [ -f out/index.html ] && [ -f out/404.html ] || stop "no finished build in out/ (npm run build)"
    connect
    remote <<< "mkdir -p \"\$b/next\"; rm -f \"\$b/next.commit\""
    limit 600 rsync -e "$ssh_by" -az --delete --exclude _headers --exclude _redirects out/ "$server:$store/next/"
    want="$(find out -type f ! -name _headers ! -name _redirects | wc -l | tr -d ' ')"
    remote <<< "got=\$(find \"\$b/next\" -type f | wc -l | tr -d ' '); [ \"\$got\" = $want ] || { echo \"STOP: \$got files arrived, $want sent\" >&2; exit 1; }; echo $(git rev-parse --short HEAD) > \"\$b/next.commit\"; echo \"uploaded \$got files\""
    ;;
  switch)
    if [ "$site" = live ] && [ "${CUTOVER_APPROVED:-}" != yes ]; then stop "the live switch needs CUTOVER_APPROVED=yes"; fi
    rules="$(sed "s/kyledilbeck\.com/$host/g" docs/cutover-hostgator.htaccess)"
    if [ "$site" = rehearsal ]; then rules="$rules"$'\nHeader always set X-Robots-Tag "noindex"'; fi
    connect
    remote <<E2
[ -f "\$b/next.commit" ] || { echo "STOP: nothing uploaded" >&2; exit 1; }
# Keep the .htaccess from before the first switch; a second deploy must not overwrite it.
if [ ! -e .htaccess.before-switch ]; then if [ -f .htaccess ]; then cp -p .htaccess .htaccess.before-switch; else : > .htaccess.before-switch; fi; fi
cat > .htaccess.next <<'RULES'
$rules
RULES
rm -rf "\$b/old"; [ ! -d _site ] || mv _site "\$b/old"; mv "\$b/next" _site; mv "\$b/next.commit" "\$b/live.commit"
cp .htaccess.next "\$b/htaccess"; mv .htaccess.next .htaccess
echo "switched to \$(cat "\$b/live.commit")"
E2
    ;;
  rollback)
    connect
    remote <<'E2'
[ -e .htaccess.before-switch ] || { echo "STOP: no switch to undo" >&2; exit 1; }
cp -p .htaccess.before-switch .htaccess.next; mv .htaccess.next .htaccess; rm .htaccess.before-switch
rm -rf "$b/old"; [ ! -d _site ] || mv _site "$b/old"
echo "rolled back: the .htaccess from before the switch is in place"
E2
    ;;
  # WordPress and its plugins write to the same .htaccess whenever they run, WP-CLI included.
  repair)
    connect
    remote <<'E2'
[ -e .htaccess.before-switch ] && [ -f "$b/htaccess" ] || { echo "STOP: the new site is not switched on" >&2; exit 1; }
cp "$b/htaccess" .htaccess.next; mv .htaccess.next .htaccess
echo "repaired: the new site's .htaccess is in place"
E2
    ;;
  status)
    connect
    remote <<'E2'
if [ -e .htaccess.before-switch ]; then echo "serving: the new site, $(cat "$b/live.commit")"; cmp -s .htaccess "$b/htaccess" || echo "CHANGED: something edited .htaccess; run repair"; else echo "serving: what was there before"; fi
[ ! -f "$b/next.commit" ] || echo "uploaded, not switched: $(cat "$b/next.commit")"
E2
    ;;
  *) stop "unknown action '$action' (upload, switch, rollback, status, repair)" ;;
esac
