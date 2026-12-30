// Finds the book and lends it in one step, so two people who
// ask at the same moment cannot both get it.
db.books.findOneAndUpdate(
  { title: "Kindred", lentTo: null },
  { $set: { lentTo: "Sam" } },
);
