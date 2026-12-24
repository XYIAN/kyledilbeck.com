const byYear = Object.groupBy(
  books,
  (book) => book.year,
);

for (const [year, list] of Object.entries(byYear)) {
  console.log(year, list.map((b) => b.title));
}
