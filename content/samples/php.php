<?php
$find = $pdo->prepare(
    'SELECT title FROM books WHERE year >= :year'
);
$find->execute(['year' => 2020]);

foreach ($find as $book) {
    echo htmlspecialchars($book['title']), PHP_EOL;
}
