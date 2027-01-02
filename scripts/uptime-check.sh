#!/usr/bin/env bash
# Asks each address in uptime-targets.txt for its page and sends a mail when one goes down and when it is back.
# The host's timer runs it every 15 minutes. How it decides, installing and removing: docs/uptime-check.md.
#
# The mail address is one line in the file "alert-address" next to this script, made on the host and kept out of the
# repository. Exit: 0 done, 1 a mail or a note could not be written, 2 not set up.
set -uf
umask 077
PATH="${PATH:-}:/usr/bin:/bin"

here="$(cd "$(dirname "$0")" && pwd)"
targets="${UPTIME_TARGETS:-$here/uptime-targets.txt}"
address_file="${UPTIME_ADDRESS_FILE:-$here/alert-address}"
state="${UPTIME_STATE:-$here/state}"
sendmail="${UPTIME_SENDMAIL:-/usr/sbin/sendmail}"
seconds="${UPTIME_TIMEOUT:-10}"
pause="${UPTIME_RETRY_PAUSE:-60}"
limit="${UPTIME_MAX_MAILS:-6}"

now() { TZ=America/Los_Angeles date "+$1"; }
say() { echo "$(now '%Y-%m-%d %H:%M %Z') $*"; }

[ -r "$targets" ] || { say "no list of targets at $targets"; exit 2; }
to="$(cat "$address_file" 2>/dev/null)"
[[ "$to" =~ ^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]+$ ]] || { say "$address_file must hold one mail address"; exit 2; }
list="$(grep -E '^https?://[^[:space:]]+$' "$targets")"
[ -n "$list" ] || { say "no address in $targets"; exit 2; }

mkdir -p "$state" || exit 1
# One run at a time. A lock older than 10 minutes was left by a run that was stopped.
lock="$state/lock"
if ! mkdir "$lock" 2>/dev/null; then
  [ -n "$(find "$lock" -maxdepth 0 -mmin +10 2>/dev/null)" ] || exit 0
  rmdir "$lock" 2>/dev/null && mkdir "$lock" 2>/dev/null || exit 1
fi
trap 'rmdir "$lock" 2>/dev/null' EXIT

# Prints nothing when the address answers, else what was seen.
seen() {
  local code status
  code="$(curl -q -sS -L -o /dev/null -m "$seconds" -A 'kyledilbeck-uptime-bot/1.0' -w '%{http_code}' "$1" 2>/dev/null </dev/null)"
  status=$?
  if [ "$status" = 28 ]; then echo "no answer within $seconds s"
  elif [ "$status" != 0 ]; then echo "no answer (curl error $status)"
  elif [[ "$code" != 2?? ]]; then echo "HTTP $code"
  fi
}

# Every target once; the ones that failed once more after a pause.
failed=""
for url in $list; do [ -z "$(seen "$url")" ] || failed="$failed $url"; done
[ -z "$failed" ] || sleep "$pause"

# "down" holds the targets the recipient has been told are down. It changes only when a mail has been handed over.
told=" $(cat "$state/down" 2>/dev/null | tr '\n' ' ') "
still="" body="" downs=0 backs=0
for url in $list; do
  what=""
  case " $failed " in *" $url "*) what="$(seen "$url")" ;; esac
  case "$told" in *" $url "*) was=down ;; *) was=up ;; esac
  [ -z "$what" ] || still="$still$url"$'\n'
  if [ -n "$what" ] && [ "$was" = up ]; then
    downs=$((downs + 1)); body="${body}DOWN $url"$'\n'"     $(now '%Y-%m-%d %H:%M %Z'), seen: $what"$'\n'
  elif [ -z "$what" ] && [ "$was" = down ]; then
    backs=$((backs + 1)); body="${body}BACK $url"$'\n'"     $(now '%Y-%m-%d %H:%M %Z'), it answers again"$'\n'
  fi
done
[ -n "$body" ] || exit 0

# The day's limit. The count is written before the mail goes, so a failure can never lead to mail without end.
today="$(now %F)"
count=0
if [ -e "$state/mails" ]; then
  line="$(cat "$state/mails" 2>/dev/null)" || { say "cannot read $state/mails, nothing sent"; exit 1; }
  if [[ "$line" =~ ^([0-9]{4}-[0-9]{2}-[0-9]{2})\ ([0-9]{1,4})$ ]]; then
    [ "${BASH_REMATCH[1]}" != "$today" ] || count=$((10#${BASH_REMATCH[2]}))
  else
    say "$state/mails is damaged, nothing sent today"
    echo "$today $limit" > "$state/mails"
    exit 0
  fi
fi
if [ "$count" -ge "$limit" ]; then say "limit of $limit mails reached, not sent:"; printf '%s' "$body"; exit 0; fi
count=$((count + 1))
echo "$today $count" > "$state/mails" || { say "cannot write $state/mails, nothing sent"; exit 1; }

subject="Uptime:"
[ "$downs" = 0 ] || subject="$subject $downs down"
[ "$downs" = 0 ] || [ "$backs" = 0 ] || subject="$subject,"
[ "$backs" = 0 ] || subject="$subject $backs back"
[ "$count" -lt "$limit" ] || body="$body"$'\n'"This is the last mail for today (limit $limit)."$'\n'

printf '%s' "$body"
if ! printf 'To: %s\nSubject: %s\nContent-Type: text/plain; charset=utf-8\n\n%s' "$to" "$subject" "$body" | "$sendmail" -t; then
  say "the mail was not accepted, trying again on the next run"
  exit 1
fi
printf '%s' "$still" > "$state/down.next" && mv "$state/down.next" "$state/down" || { say "cannot write $state/down"; exit 1; }
