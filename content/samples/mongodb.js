db.books.aggregate([
  { $match: { year: { $gte: 2020 } } },
  { $group: { _id: "$author", books: { $sum: 1 } } },
  { $sort: { books: -1 } },
  { $limit: 5 },
]);
