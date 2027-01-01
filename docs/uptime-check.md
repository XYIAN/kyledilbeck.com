# The uptime check

A small script that the host's timer (cron) runs every 15 minutes. It asks each address in `scripts/uptime-targets.txt`
for its page and sends a mail when one goes down and when it is back. It needs `bash` and `curl`, and no key or password.

## What counts as down

- A check is one request: redirects are followed, the whole of it has 10 seconds, and the end must be a 2xx answer.
- A target that fails is asked once more, 60 seconds later. It is down only after two failed checks in a row, so a blip sends
  nothing.

## What it sends

- One mail when a target goes down and one when it is back. Nothing in between.
- A mail names each target, the time (Pacific) and what was seen. Changes found in the same run share one mail.
- At most 6 mails in one Pacific day, whatever happens. The sixth says that it is the last. A change that could not be told is
  told the next day, if it still holds. A target that went down and came back unheard is never told.
- A mail that the mail program refuses is tried again on the next run. It still counts toward the 6.
- If the script cannot write its own notes, it sends nothing.

## What it cannot see

- **If the host is down, the check does not run** and no mail comes. The script runs on the same server as `kyledilbeck.com`
  and `play.`.
- It asks from the server itself, so trouble between the server and visitors (a network or DNS problem elsewhere) can go
  unnoticed.
- A page that answers 200 with broken content counts as up.
- The mail leaves through the same server. It can be delayed or land in spam.
- The Discord bot is not checked: its repository does not document a public address for its health page.

## Where it lives on the host

Everything is in `~/uptime/`, outside the web root:

| File | What it is |
|---|---|
| `uptime-check.sh`, `uptime-targets.txt` | Copies of the two files in `scripts/` |
| `alert-address` | One line: the address that gets the mail. Made on the host, never in this repository |
| `state/` | What has been told, and how many mails went today |
| `uptime.log` | One line for each change and each problem |

## Install

From a checkout of this repository, with the SSH alias of the host. Run the three commands a minute apart (the host refuses
connections that come close together). Replace `<ADDRESS>`.

```sh
ssh kd-hostgator 'mkdir -p ~/uptime && chmod 700 ~/uptime && echo "<ADDRESS>" > ~/uptime/alert-address && chmod 600 ~/uptime/alert-address'
scp scripts/uptime-check.sh scripts/uptime-targets.txt kd-hostgator:uptime/
ssh kd-hostgator 'bash ~/uptime/uptime-check.sh; echo "exit $?"; (crontab -l 2>/dev/null; echo '\''*/15 * * * * /usr/bin/bash "$HOME/uptime/uptime-check.sh" >> "$HOME/uptime/uptime.log" 2>&1'\'') | crontab -; crontab -l'
```

The timer line, as `crontab -l` shows it (every 15 minutes is the shortest the host allows):

```
*/15 * * * * /usr/bin/bash "$HOME/uptime/uptime-check.sh" >> "$HOME/uptime/uptime.log" 2>&1
```

Run the third command once only: a second run adds a second line.

## Test

- On this computer: `node --test tests/uptime.test.mjs`. It uses a local stand-in for the sites and for the mail program.
- On the host, one test mail: run the check once against an address that does not exist, with notes of its own.

```sh
ssh kd-hostgator 'cd ~/uptime && echo https://kyledilbeck.com/uptime-test-no-such-page > /tmp/uptime-test.$$ && UPTIME_TARGETS=/tmp/uptime-test.$$ UPTIME_STATE=$(mktemp -d) bash uptime-check.sh; rm /tmp/uptime-test.$$'
```

## Change the targets

Edit `scripts/uptime-targets.txt`, then copy it to `~/uptime/` again.

## Remove

```sh
ssh kd-hostgator 'crontab -l | grep -v uptime-check.sh | crontab -; crontab -l'
```

The folder `~/uptime/` then does nothing and can be deleted.
