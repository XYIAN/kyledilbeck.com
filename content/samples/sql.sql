SELECT a.name, COUNT(*) AS books
FROM authors AS a
JOIN books AS b ON b.author_id = a.id
WHERE b.year >= 2020
GROUP BY a.name
HAVING COUNT(*) > 1
ORDER BY books DESC;
