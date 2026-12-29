-- Safe to run twice: it replaces the day, it does not add to it
DECLARE yesterday DATE DEFAULT CURRENT_DATE() - 1;

BEGIN TRANSACTION;
DELETE FROM site.daily WHERE day = yesterday;
INSERT INTO site.daily (day, page, views)
  SELECT day, page, COUNT(*)
  FROM site.visits
  WHERE day = yesterday
  GROUP BY day, page;
COMMIT TRANSACTION;
