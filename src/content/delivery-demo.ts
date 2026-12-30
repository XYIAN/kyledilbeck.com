// "Try it" in the GitHub Actions, Docker and Terraform popups: pick something and read what happens. tests/tools.test.mjs
// runs the changes, and counts Terraform's rows.
export type Outcome = { id: string; ask: string; found: string; rows: readonly (readonly [string, string])[]; code: string };

const checks = (names: string, answer: string, live: string): Outcome["rows"] => [
  ["Does every name exist?", names],
  ["Do 2 and 3 make 5?", answer],
  ["The change", live],
];
export const changes: readonly Outcome[] = [
  { id: "good", ask: "Send in a good change", found: "All checks passed. It can go live once a colleague agrees.", rows: checks("Passed", "Passed", "Can go live"), code: "prices.reduce((sum, price) => sum + price, 0)" },
  { id: "typo", ask: "Send in one with a typing mistake", found: "Stopped at the first check: the name “pirce” does not exist.", rows: checks("Failed", "Not run", "Stays out"), code: "prices.reduce((sum, price) => sum + pirce, 0)" },
  { id: "wrong", ask: "Send in one that adds up wrong", found: "Stopped at the second check: 2 and 3 should make 5, and here they make -5.", rows: checks("Passed", "Failed", "Stays out"), code: "prices.reduce((sum, price) => sum - price, 0)" },
];

export const places: readonly Outcome[] = [
  { id: "mine", ask: "Run it on my computer", found: "It works: everything it needs is already here.", rows: [["The program", "Here"], ["Node.js, which runs it", "Here"], ["The tool for pictures", "Here"]], code: "node src/server.mjs" },
  { id: "bare", ask: "Send only the program to a server", found: "It does not start: two things it needs are missing.", rows: [["The program", "On the server"], ["Node.js, which runs it", "Missing"], ["The tool for pictures", "Missing"]], code: "node src/server.mjs" },
  { id: "box", ask: "Send it in its box", found: "It works: what it needs came along. The server itself only needs Docker.", rows: [["The program", "In the box"], ["Node.js, which runs it", "In the box"], ["The tool for pictures", "In the box"]], code: "docker run -p 3000:3000 example.com/books-api:1.4.2" },
];

export const plans: readonly Outcome[] = [
  { id: "add", ask: "Add storage for old books", found: "One thing is added. What exists is not touched.", rows: [["Storage for covers", "Stays"], ["Storage for old books", "Added"]], code: "Plan: 1 to add, 0 to change, 0 to destroy." },
  { id: "label", ask: "Put a label on the storage", found: "One thing is changed. It stays in its place, with everything in it.", rows: [["Storage for covers", "Changed"]], code: "Plan: 0 to add, 1 to change, 0 to destroy." },
  { id: "move", ask: "Move the storage to another region", found: "It would be deleted and made again, and the covers in it would be gone.", rows: [["Storage for covers", "Deleted and made again"]], code: "Plan: 1 to add, 0 to change, 1 to destroy." },
];
