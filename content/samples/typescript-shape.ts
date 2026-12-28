type Book = { title: string; year: number };

function label(book: Book) {
  return `${book.title} (${book.year})`;
}

label({ title: "Dune", year: 1965 }); // "Dune (1965)"

// label({ title: "Dune" });
// The editor says at once: Property 'year' is missing
