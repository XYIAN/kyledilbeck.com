// Ask for book 42, then show its title
const answer = await fetch("/api/books/42");
const book = await answer.json();

show(book.title); // Dune
