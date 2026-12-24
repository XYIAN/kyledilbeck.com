import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { pageWeight } from "../scripts/page-weight.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const facts = JSON.parse(read("src/content/site-facts.json"));

test("the page about this site links to its code", () => {
  assert.match(read("out/built/index.html"), /<a href="https:\/\/github\.com\/XYIAN\/kyledilbeck\.com"[^>]*>See the code on GitHub<\/a>/);
});

test("the page about this site shows the script's figures, and they are not out of date", () => {
  const page = read("out/built/index.html").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ");
  const { tests, lighthouse, weight, ci } = facts;
  for (const shown of [tests.unit + tests.browser, `${tests.unit} on code`, `${tests.browser} in a real browser`, `${lighthouse.seconds} s`, `Accessibility ${lighthouse.accessibility}`, `${weight.js} KB`, facts.commit.slice(0, 7)]) {
    assert.ok(page.includes(String(shown)), `the page lacks ${shown}`);
  }
  assert.equal(ci.passed, true);
  assert.deepEqual(facts.packages, Object.keys(JSON.parse(read("package.json")).dependencies));
  const now = pageWeight();
  for (const part of ["html", "css", "js"]) {
    assert.ok(Math.abs(now[part] - weight[part]) <= Math.max(3, weight[part] * 0.1), `${part} is now ${now[part]} KB, not ${weight[part]}: run scripts/site-facts.mjs`);
  }
});
