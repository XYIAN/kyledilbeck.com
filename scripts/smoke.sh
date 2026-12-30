#!/usr/bin/env bash
# Read-only smoke test for kyledilbeck.com. GET/HEAD requests only; no login, no POST, no writes.
#
#   scripts/smoke.sh                      # live site
#   BASE=https://staging.example scripts/smoke.sh
#   MODE=wp scripts/smoke.sh              # the WordPress site, after a rollback: adds the WordPress-only checks
#   PREVIEW=1 BASE=https://new.kyledilbeck.com scripts/smoke.sh   # a copy without a www name
#
# Exit 0 = every PASS/FAIL check passed. INFO lines never fail the run; they record
# versions and exposure so two runs can be diffed (before and after an update).

set -u
BASE="${BASE:-https://kyledilbeck.com}"
MODE="${MODE:-static}"
HOST="${BASE#*://}"; HOST="${HOST%%/*}"
UA="kyledilbeck-smoke/1.0"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
fail=0; pass=0

ok()   { pass=$((pass+1)); printf 'PASS  %s\n' "$1"; }
bad()  { fail=$((fail+1)); printf 'FAIL  %s\n' "$1"; }
info() { printf 'INFO  %s\n' "$1"; }
code() { curl -sS -o /dev/null -m 25 -A "$UA" -w '%{http_code}' "$1" 2>/dev/null; }
expect_code() { # label url want
  local got; got="$(code "$2")"
  if [ "$got" = "$3" ]; then ok "$1 -> $got"; else bad "$1 -> $got (want $3)"; fi
}
expect_text() { # label file pattern
  if grep -qiE "$3" "$2"; then ok "$1"; else bad "$1 (pattern not found: $3)"; fi
}

echo "# smoke $BASE mode=$MODE"

# --- 1. Reachability and redirects ---------------------------------------------------------
expect_code "home" "$BASE/" 200
# PREVIEW=1 skips the apex/www redirect checks (a preview host has no www name).
if [ "${PREVIEW:-0}" != "1" ]; then
r="$(curl -sS -o /dev/null -m 25 -A "$UA" -w '%{http_code} %{redirect_url}' "http://$HOST/")"
case "$r" in "301 https://$HOST/"*) ok "http -> https ($r)";; *) bad "http -> https ($r)";; esac
r="$(curl -sS -o /dev/null -m 25 -A "$UA" -w '%{http_code} %{redirect_url}' "https://www.$HOST/")"
case "$r" in 30[18]\ https://$HOST/*) ok "www -> apex ($r)";; *) bad "www -> apex ($r)";; esac
fi
expect_code "unknown path is a 404" "$BASE/smoke-test-no-such-page-$$/" 404

# --- 2. TLS ----------------------------------------------------------------------------------
if [ "${BASE%%://*}" = "http" ]; then info "TLS skipped: $BASE is plain http (local build)"; else
end="$(echo | openssl s_client -servername "$HOST" -connect "$HOST:443" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)"
if [ -n "$end" ]; then
  if echo | openssl s_client -servername "$HOST" -connect "$HOST:443" 2>/dev/null | openssl x509 -noout -checkend $((14*86400)) >/dev/null; then
    ok "TLS cert valid for 14+ days"
  else bad "TLS cert expires within 14 days ($end)"; fi
else bad "TLS cert unreadable"; fi
fi

# --- 3. Home page content ----------------------------------------------------------------------
curl -sS -m 30 -A "$UA" "$BASE/" -o "$TMP/home.html"
size=$(wc -c < "$TMP/home.html" | tr -d ' ')
if [ "$size" -gt 20000 ]; then ok "home has a body"; else bad "home body too small ($size bytes)"; fi
expect_text "title names Kyle Dilbeck" "$TMP/home.html" '<title>[^<]*Kyle Dilbeck'
sections="about me|my skills|experience"; [ "$MODE" = "wp" ] && sections="$sections|what i do"
IFS='|' read -r -a secs <<< "$sections"
for s in "${secs[@]}"; do
  expect_text "section present: $s" "$TMP/home.html" "$s"
done
if grep -qE '<b>(Fatal error|Warning|Notice|Parse error|Deprecated)</b>:|There has been a critical error|Error establishing a database connection' "$TMP/home.html"; then
  bad "PHP or WordPress error text in home page"
else ok "no PHP/WordPress error text"; fi

# --- 4. Pages and documents linked from home -----------------------------------------------------
for p in /contact/ /portfolio/ /booking/ /meeting-confirmation/; do expect_code "page $p" "$BASE$p" 200; done
[ "$MODE" = "wp" ] || expect_code "page /built/" "$BASE/built/" 200
[ "$MODE" = "wp" ] || expect_code "page /privacy/" "$BASE/privacy/" 200
# Calendly booking: the "Book a Call" badge on the home page and a booking widget or link on Contact.
expect_text "Calendly booking link on home" "$TMP/home.html" 'calendly\.com/xyian'
expect_text "Book a Call label on home" "$TMP/home.html" 'Book a Call'
curl -sS -m 30 -A "$UA" "$BASE/contact/" -o "$TMP/contact.html"
expect_text "Calendly booking on contact page" "$TMP/contact.html" 'calendly\.com/xyian'
if [ "$MODE" = "wp" ]; then expect_text "Calendly badge script on home" "$TMP/home.html" 'initBadgeWidget'; fi
pdfs="$(grep -oE "href=\"[^\"]+\.pdf\"" "$TMP/home.html" | sed 's/^href="//;s/"$//' | sort -u)"
n=0
for u in $pdfs; do
  n=$((n+1))
  # The resume is a GitHub release file: it answers after redirects, and without a PDF content type. So read the file.
  if [ "$(curl -sSL -m 40 -A "$UA" "$u" 2>/dev/null | head -c 5)" = "%PDF-" ]; then
    ok "pdf ${u##*/}"; else bad "pdf ${u##*/}"; fi
done
info "resume PDFs linked from home: $n (target after cleanup: 1)"

# --- 5. Assets the layout depends on --------------------------------------------------------------
# Absolute same-origin or root-relative CSS/JS (and Pagelayer's .php asset bundlers), with or without a query.
assets="$(grep -oE "(src|href)=\"(https?://$HOST)?/[^\"/][^\"]*\.(css|js|php)(\?[^\"]*)?\"" "$TMP/home.html" | sed -E 's/^(src|href)="//;s/"$//;s/&#038;/\&/g;s/&amp;/\&/g' | sed -E "s#^/#$BASE/#" | sort -u)"
an=0; abad=0
for u in $assets; do
  an=$((an+1)); c="$(code "$u")"
  [ "$c" = "200" ] || { abad=$((abad+1)); info "asset $c $u"; }
done
if [ "$an" -gt 0 ] && [ "$abad" -eq 0 ]; then ok "all $an same-origin CSS/JS assets return 200"; else bad "$abad of $an same-origin assets failed"; fi

# --- 6. WordPress-only checks ------------------------------------------------------------------------
if [ "$MODE" = "wp" ]; then
  expect_code "REST API root" "$BASE/wp-json/" 200
  expect_code "login page reachable" "$BASE/wp-login.php" 200
  expect_code "sitemap" "$BASE/sitemap.xml" 200
  expect_text "Pagelayer markup rendered" "$TMP/home.html" 'pagelayer-row'
  expect_text "Pagelayer Pro front-end script loaded" "$TMP/home.html" 'premium-frontend\.js'
  n_counter=$(grep -oE 'pagelayer-counter' "$TMP/home.html" | wc -l | tr -d ' ')
  n_timeline=$(grep -oE 'pagelayer-timeline' "$TMP/home.html" | wc -l | tr -d ' ')
  n_progress=$(grep -oE 'pagelayer-progress' "$TMP/home.html" | wc -l | tr -d ' ')
  info "widget markers: counter=$n_counter timeline=$n_timeline progress=$n_progress row=$(grep -oE 'pagelayer-row' "$TMP/home.html" | wc -l | tr -d ' ')"

  # Versions visible without a login (diff these across runs).
  info "WordPress: $(grep -oE 'content="WordPress [0-9.]+"' "$TMP/home.html" | head -1)"
  info "Pagelayer (free): $(grep -oE 'plugins/pagelayer/[^"]*ver=[0-9.]+' "$TMP/home.html" | grep -oE 'ver=[0-9.]+' | sort -u | tr '\n' ' ')"
  info "theme: $(grep -oE 'themes/[a-z0-9-]+/[^"]*ver=[0-9.]+' "$TMP/home.html" | sed -E 's#themes/([a-z0-9-]+)/.*ver=([0-9.]+)#\1 \2#' | sort -u | tr '\n' ' ')"

  # Exposure. Informational: these are hardening targets, not regressions.
  u="$(curl -sS -m 25 -A "$UA" "$BASE/wp-json/wp/v2/users" | grep -oE '"slug":"[^"]+"' | tr '\n' ' ')"
  info "exposure: REST user list -> ${u:-none}"
  info "exposure: /?author=1 -> $(curl -sS -o /dev/null -m 25 -A "$UA" -w '%{http_code} %{redirect_url}' "$BASE/?author=1")"
  info "exposure: /xmlrpc.php -> $(code "$BASE/xmlrpc.php") (405 on GET means it is enabled)"
  info "exposure: /readme.html -> $(code "$BASE/readme.html")"
  info "exposure: uploads directory listing -> $(code "$BASE/wp-content/uploads/")"
  info "exposure: old temporary URL still in page -> $(grep -c 'temporary\.site' "$TMP/home.html")"
fi

# --- 7. Security headers (informational) ----------------------------------------------------------------
hdr="$(curl -sSI -m 25 -A "$UA" "$BASE/" | tr -d '\r')"
for h in strict-transport-security content-security-policy x-content-type-options x-frame-options referrer-policy permissions-policy; do
  v="$(echo "$hdr" | grep -i "^$h:" | head -1)"
  info "header $h: ${v:-missing}"
done

# --- 8. Known content problems (informational; these should flip after phase 3) ---------------------------
txt="$(perl -0pe 's/<(script|style)\b.*?<\/\1>/ /gs; s/<[^>]+>/ /g' "$TMP/home.html")"
info "content: mentions CPT -> $(echo "$txt" | grep -ciE 'CPT Group')"
info "content: 'Age:' shown -> $(echo "$txt" | grep -ciE 'Age *:')"
info "content: phone-number-shaped strings -> $(echo "$txt" | grep -oE '\(?[0-9]{3}\)?[ .-][0-9]{3}[ .-][0-9]{4}' | sort -u | wc -l | tr -d ' ')"

echo "# result: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
