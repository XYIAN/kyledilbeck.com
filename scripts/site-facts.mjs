// Writes src/content/site-facts.json, every figure on /built/. Nothing on that page is typed by hand.
// Commit, build without PARALLAX, put that build online, then:
//   node scripts/site-facts.mjs https://new.kyledilbeck.com
// It runs all tests itself and stops if one fails. Needs `gh`, Google Chrome and, the first time, a download of Lighthouse.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pageWeight } from "./page-weight.mjs";

const site = process.argv[2];
if (!site?.startsWith("https://")) throw new Error("Which address? For example https://new.kyledilbeck.com");
const californiaDay = (time) => new Date(time).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const cwd = new URL("..", import.meta.url).pathname;
// The test that the old figures are fresh must not stop us from replacing them.
const env = { ...process.env, SITE_FACTS: "1" };
const run = (command, ...args) => execFileSync(command, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"], env });

if (run("git", "status", "--porcelain").trim()) throw new Error("Commit first: the figures belong to a commit");
const commit = run("git", "rev-parse", "HEAD").trim();
const built = readFileSync(new URL("../out/index.html", import.meta.url), "utf8");
if ((await (await fetch(`${site}/`)).text()) !== built) throw new Error(`${site} does not serve the build in out/`);

const unit = Number(run("node", "--test", "--test-reporter=tap", ...run("git", "ls-files", "tests/*.test.mjs").trim().split("\n")).match(/^# pass (\d+)$/m)[1]);
const { expected, unexpected, flaky } = JSON.parse(run("npx", "playwright", "test", "-c", "e2e/playwright.config.ts", "--reporter=json")).stats;
if (unexpected || flaky) throw new Error(`Browser tests: ${unexpected} failed, ${flaky} only passed on a second try`);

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
  tests: { unit, browser: expected },
  ci: { passed: ci.conclusion === "success", on: californiaDay(ci.updatedAt), commit: ci.headSha },
  /** The middle one of three runs. */
  lighthouse: lighthouse.sort((a, b) => a.performance - b.performance)[1],
  weight: pageWeight(),
  packages: Object.keys(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).dependencies),
};
writeFileSync(new URL("../src/content/site-facts.json", import.meta.url), `${JSON.stringify(facts, null, 2)}\n`);
console.log(JSON.stringify(facts, null, 2));
