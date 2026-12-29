# Is it running, and since when?
systemctl status books-api --no-pager

# What did it say in the last hour, in its own words?
journalctl -u books-api --since "1 hour ago" --no-pager
