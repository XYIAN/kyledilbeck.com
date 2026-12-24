-- The latest book of each author, in one pass
SELECT DISTINCT ON (author_id)
       author_id, title, published_on
FROM books
ORDER BY author_id, published_on DESC;

CREATE INDEX ON books (author_id, published_on DESC);
