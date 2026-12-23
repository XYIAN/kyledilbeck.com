-- Visitors per day from the GA4 export
SELECT event_date,
       COUNT(DISTINCT user_pseudo_id) AS visitors
FROM `project.analytics_123456.events_*`
WHERE _TABLE_SUFFIX BETWEEN '20261201' AND '20261207'
GROUP BY event_date
ORDER BY event_date;
