-- PostgreSQL. Nothing happens if the book is already out.
WITH taken AS (
  UPDATE books SET on_shelf = false
  WHERE id = 42 AND on_shelf
  RETURNING id
)
INSERT INTO loans (book_id, reader)
SELECT id, 'Sam' FROM taken;
