// "Try it" in the MongoDB popup: one list with three things in it, each with its own fields. tests/tools.test.mjs
// finds each record with the filter that the popup shows.
export type Thing = { kind: string; title: string } & Record<string, string | number>;

const book: Thing = { kind: "book", title: "Kindred", author: "Octavia E. Butler", year: 1979 };
const movie: Thing = { kind: "movie", title: "Arrival", director: "Denis Villeneuve", minutes: 116 };
const game: Thing = { kind: "game", title: "Chess", players: 2 };
export const shelf: readonly Thing[] = [book, movie, game];

const find = (record: Thing, has: string) => ({
  id: record.kind,
  ask: `Find the ${record.kind}`,
  found: `1 ${record.kind} found. ${has}`,
  query: `db.shelf.find({ kind: "${record.kind}" })`,
  record,
});
export const finds = [
  find(book, "It has an author and a year."),
  find(movie, "It has no author: it has a director and a length."),
  find(game, "It has none of those: it only has a number of players."),
];
