// "Try it" in the MongoDB popup: one list with three things in it, each with its own fields. tests/tools.test.mjs
// finds each record with the filter that the popup shows.
export type Thing = { kind: string; title: string } & Record<string, string | number>;

const book: Thing = { kind: "book", title: "Kindred", author: "Octavia E. Butler", year: 1979 };
const film: Thing = { kind: "film", title: "Arrival", director: "Denis Villeneuve", minutes: 116 };
const game: Thing = { kind: "game", title: "Chess", players: 2 };
export const shelf: readonly Thing[] = [book, film, game];

const find = (record: Thing) => ({
  id: record.kind,
  ask: `Find the ${record.kind}`,
  found: `1 ${record.kind} found, with its own fields.`,
  query: `db.shelf.find({ kind: "${record.kind}" })`,
  record,
});
export const finds = shelf.map(find);
