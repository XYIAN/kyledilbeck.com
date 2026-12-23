import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

// Reads line by line, so a huge file is no problem.
const input = createReadStream("server.log");
let errors = 0;
for await (const line of createInterface({ input })) {
  if (line.includes("ERROR")) errors++;
}
console.log(errors);
