# The five addresses with the most failed logins
grep "Failed password" /var/log/auth.log |
  grep -oE "([0-9]+\.){3}[0-9]+" |
  sort | uniq -c | sort -rn |
  head -5
