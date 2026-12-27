type Book = { title: string; year: number };

function label(book: Book) {
  return `${book.title} (${book.year})`;
}

label({ title: "Dune", year: 1965 }); // "Dune (1965)"
// @ts-expect-error: no year, and we hear it right away
label({ title: "Dune" });
