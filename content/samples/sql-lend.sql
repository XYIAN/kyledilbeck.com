BEGIN;

UPDATE books SET on_shelf = 0 WHERE id = 42;
INSERT INTO loans (book_id, reader) VALUES (42, 'Sam');

COMMIT; -- Only now does either of them count
