// "Try it" in the SQL popup: a table of six books and three questions. tests/tools.test.mjs runs every query in
// SQLite and compares the rows, so the answers are what a real database gives.
export const books = [
  { title: "Dune", author: "Frank Herbert", year: 1965 },
  { title: "Kindred", author: "Octavia E. Butler", year: 1979 },
  { title: "Parable of the Sower", author: "Octavia E. Butler", year: 1993 },
  { title: "The Martian", author: "Andy Weir", year: 2011 },
  { title: "Klara and the Sun", author: "Kazuo Ishiguro", year: 2021 },
  { title: "Project Hail Mary", author: "Andy Weir", year: 2021 },
] as const;

export type SqlQuestion = { id: string; ask: string; found: string; sql: string; columns: readonly string[]; rows: readonly (readonly (string | number)[])[] };

const all = books.map((b) => [b.title, b.author, b.year]);

export const questions: readonly SqlQuestion[] = [
  { id: "all", ask: "Show me every book", found: "6 books found.", sql: "SELECT title, author, year\nFROM books\nORDER BY year, title", columns: ["Title", "Author", "Year"], rows: all },
  {
    id: "new",
    ask: "Which books are from 2000 or later?",
    found: "3 books found.",
    sql: "SELECT title, author, year\nFROM books\nWHERE year >= 2000\nORDER BY year, title",
    columns: ["Title", "Author", "Year"],
    rows: all.slice(3),
  },
  {
    id: "count",
    ask: "How many books do we have by each author?",
    found: "4 authors found.",
    sql: "SELECT author, COUNT(*)\nFROM books\nGROUP BY author\nORDER BY COUNT(*) DESC, author",
    columns: ["Author", "Books"],
    rows: [["Andy Weir", 2], ["Octavia E. Butler", 2], ["Frank Herbert", 1], ["Kazuo Ishiguro", 1]],
  },
];
