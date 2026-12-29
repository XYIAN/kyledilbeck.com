# Refuses to run if it would read more than 1 GB
bq query --use_legacy_sql=false \
  --maximum_bytes_billed=1000000000 '
  SELECT page, COUNT(*) AS views
  FROM site.visits
  WHERE day >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
  GROUP BY page
  ORDER BY views DESC'
