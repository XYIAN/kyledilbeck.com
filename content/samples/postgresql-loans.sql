-- A book can have one open loan, whatever the program does.
CREATE UNIQUE INDEX one_open_loan ON loans (book_id)
  WHERE returned_on IS NULL;

INSERT INTO loans (book_id, reader) VALUES (42, 'Sam');
INSERT INTO loans (book_id, reader) VALUES (42, 'Alex');
-- The second one is refused.
