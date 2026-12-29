# Is it running, and since when?
systemctl status books-api --no-pager

# What went wrong in the last hour, in its own words?
journalctl -u books-api --since "1 hour ago" -p err --no-pager
