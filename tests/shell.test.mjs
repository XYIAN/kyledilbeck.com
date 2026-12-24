import assert from "node:assert/strict";
import { test } from "node:test";
import { runCommand } from "../src/lib/shell.ts";

const facts = { summary: "A summary.", email: "a@b.test", jobs: ["One", "Two"], links: [{ label: "GitHub", href: "https://github.com/x" }] };

test("the terminal answers from the facts it is given, and every command in help works", () => {
  assert.equal(runCommand("whoami", facts).text, "A summary.");
  assert.equal(runCommand("  JOBS ", facts).text, "One\nTwo");
  assert.match(runCommand("contact", facts).text, /a@b\.test\nGitHub: https:\/\/github\.com\/x/);
  assert.deepEqual(runCommand("theme gold", facts), { text: "Theme: gold", action: "gold" });
  assert.equal(runCommand("theme pink", facts).action, undefined);
  assert.equal(runCommand("drone", facts).action, "egg");
  assert.equal(runCommand("exit", facts).action, "exit");
  assert.equal(runCommand("", facts).text, "");
  assert.match(runCommand("rm -rf /", facts).text, /^rm: not found/);
  for (const line of runCommand("help", facts).text.split("\n")) assert.doesNotMatch(runCommand(line.split(" ")[0], facts).text, /not found/, line);
});
