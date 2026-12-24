// Writes src/content/site-facts.json, every figure on /built/. Nothing on that page is typed by hand.
// Push, let CI pass, build, put that build online, then:
//   node scripts/site-facts.mjs https://new.kyledilbeck.com
// If the page weight changed, run it with --weight, commit, and only then push.
// The test counts come from the CI run of this very commit. Needs `gh`, Google Chrome and, the first time, a download of Lighthouse.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pageWeight } from "./page-weight.mjs";

const file = new URL("../src/content/site-facts.json", import.meta.url);
const packages = Object.keys(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).dependencies);
const write = (facts) => writeFileSync(file, `${JSON.stringify(facts, null, 2)}\n`);

// After a change in page weight the freshness test fails, so CI could never pass and the rest could never run.
// This first refreshes what the build alone can tell.
if (process.argv[2] === "--weight") {
  write({ ...JSON.parse(readFileSync(file, "utf8")), weight: pageWeight(), packages });
  process.exit();
}

const site = process.argv[2];
if (!site?.startsWith("https://")) throw new Error("Which address? For example https://new.kyledilbeck.com");
const californiaDay = (time) => new Date(time).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const cwd = new URL("..", import.meta.url).pathname;
const run = (command, ...args) => execFileSync(command, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });

if (run("git", "status", "--porcelain").trim()) throw new Error("Commit first: the figures belong to a commit");
const commit = run("git", "rev-parse", "HEAD").trim();
const built = readFileSync(new URL("../out/index.html", import.meta.url), "utf8");
if ((await (await fetch(`${site}/`)).text()) !== built) throw new Error(`${site} does not serve the build in out/`);

const [tested] = JSON.parse(run("gh", "run", "list", "--workflow", "ci.yml", "--commit", commit, "--status", "success", "--limit", "1", "--json", "databaseId"));
if (!tested) throw new Error(`CI has not passed on ${commit}`);
const log = run("gh", "run", "view", String(tested.databaseId), "--log");
const count = (pattern) => Number(log.match(pattern)?.[1] ?? 0);
const unit = count(/ℹ pass (\d+)/);
const browser = count(/\s(\d+) passed \(/) + count(/\s(\d+) flaky\s/); // "Flaky" passed on the second try.
if (!unit || !browser) throw new Error("No test counts in the CI log");

const [ci] = JSON.parse(run("gh", "run", "list", "--workflow", "ci.yml", "--branch", "development", "--event", "push", "--status", "completed", "--limit", "1", "--json", "conclusion,headSha,updatedAt"));

const lighthouse = [1, 2, 3].map(() => {
  const { categories, audits, lighthouseVersion } = JSON.parse(
    run("npx", "--yes", "lighthouse@13.9.1", `${site}/`, "--quiet", "--output=json", "--only-categories=performance,accessibility,best-practices", "--chrome-flags=--headless=new"),
  );
  const score = (id) => Math.round(categories[id].score * 100);
  return {
    version: lighthouseVersion,
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    seconds: Number((audits["largest-contentful-paint"].numericValue / 1000).toFixed(1)),
  };
});
console.log("Lighthouse runs:", JSON.stringify(lighthouse));

const facts = {
  commit,
  takenOn: californiaDay(new Date()),
  tests: { unit, browser },
  ci: { passed: ci.conclusion === "success", on: californiaDay(ci.updatedAt), commit: ci.headSha },
  /** The middle one of three runs. */
  lighthouse: lighthouse.sort((a, b) => a.performance - b.performance)[1],
  weight: pageWeight(),
  packages,
};
write(facts);
console.log(JSON.stringify(facts, null, 2));
