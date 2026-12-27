// "Try it" in the REST APIs popup: three questions to a small library, with fixed answers. Nothing is sent anywhere.
export type DemoRequest = {
  id: "get" | "add" | "missing";
  ask: string;
  /** What a program would send. */
  request: string;
  /** The number a server puts on its answer. */
  status: number;
  says: string;
  means: string;
  book?: { title: string; author: string; year: number };
};

export const requests: readonly DemoRequest[] = [
  {
    id: "get",
    ask: "Show me book 42",
    request: "GET /books/42",
    status: 200,
    says: "Here it is.",
    means: "200 means it worked.",
    book: { title: "Dune", author: "Frank Herbert", year: 1965 },
  },
  {
    id: "add",
    ask: "Add a new book",
    request: "POST /books",
    status: 201,
    says: "Saved. It is now book 43.",
    means: "201 means something new was made.",
    book: { title: "Kindred", author: "Octavia E. Butler", year: 1979 },
  },
  {
    id: "missing",
    ask: "Show me a book that is not there",
    request: "GET /books/999",
    status: 404,
    says: "Sorry, there is no book 999.",
    means: "404 means not found. A good app turns it into a clear message.",
  },
];
