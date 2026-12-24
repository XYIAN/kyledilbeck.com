// Keeps the tool popups honest: see docs/tool-popups.md. Reads the content files themselves.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as sass from "sass";
import ts from "typescript";
import { projects, roles, skills } from "../src/content/site.ts";
import { tools } from "../src/content/tools.ts";

const names = skills.flatMap((s) => s.items);
const jobIds = roles.map((r) => r.id);

test("job ids are the agreed ones, and each is a link target on the page", () => {
  // Links and bookmarks use these. Add to the list; never rename or remove.
  assert.deepEqual(jobIds, ["cpt", "xyian", "yamaha", "bluon", "ikaun", "media-capital", "freelance", "dd"]);
  const home = readFileSync(new URL("../out/index.html", import.meta.url), "utf8");
  for (const id of jobIds) assert.equal(home.split(`id="job-${id}"`).length - 1, 1, `job-${id}`);
});

test("every tool with content is in the skills list, and its jobs exist, newest first", () => {
  assert.ok(Object.keys(tools).length > 40, "tools not found");
  for (const [name, tool] of Object.entries(tools)) {
    assert.ok(names.includes(name), `${name} is not in the skills list`);
    assert.deepEqual(tool.jobs, jobIds.filter((id) => tool.jobs.includes(id)), `${name}: unknown, repeated or unsorted job`);
  }
});

test("every example is word for word from a job that lists the tool", () => {
  for (const [name, { jobs, example }] of Object.entries(tools)) {
    if (!example) continue;
    const role = roles.find((r) => r.id === example.job);
    assert.ok(jobs.includes(example.job), `${name}: the example's job is not in its list`);
    assert.ok([role.summary, ...role.bullets].includes(example.text), `${name}: the example is not in the ${example.job} text`);
  }
});

test("what the popups say about this site is true of this repository", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const installed = { ...pkg.dependencies, ...pkg.devDependencies };
  const proof = {
    TypeScript: "typescript" in installed,
    React: "react" in installed,
    "Next.js": "next" in installed,
    "Tailwind CSS": "tailwindcss" in installed,
    "CSS / SCSS": "sass" in installed,
    HTML: readFileSync(new URL("../src/components/Details.tsx", import.meta.url), "utf8").includes("<dialog"),
    "GitHub Actions": readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8").includes("pull_request"),
  };
  assert.deepEqual(Object.keys(tools).filter((n) => tools[n].here).sort(), Object.keys(proof).sort(), "a claim has no proof here");
  for (const [name, ok] of Object.entries(proof)) assert.ok(ok, `${name} is not used here`);
});

test("portfolio sites named in a popup link to their public code", () => {
  const named = new Set(Object.values(tools).flatMap((t) => t.projects ?? []));
  assert.ok(named.size > 0);
  for (const name of named) assert.match(projects.find((p) => p.name === name)?.source ?? "", /^https:\/\/github\.com\/XYIAN/, name);
});

test("every tool has content, and only Express and AWS have no job", () => {
  assert.deepEqual(names.filter((n) => !(n in tools)), []);
  assert.deepEqual(names.filter((n) => tools[n].jobs.length === 0), ["Express", "AWS"]);
});

test("every tool outside Practice has its own short code sample, and no file is left over", () => {
  const dir = new URL("../content/samples/", import.meta.url);
  const practice = skills.find((s) => s.group === "Practice").items;
  assert.deepEqual(names.filter((n) => !tools[n].sample), practice);
  const used = names.flatMap((n) => tools[n].sample ?? []);
  assert.deepEqual(used.toSorted(), readdirSync(dir).sort());
  for (const file of used) {
    const code = readFileSync(new URL(file, dir), "utf8");
    const lines = code.trimEnd().split("\n");
    assert.ok(lines.length <= 12, `${file} has ${lines.length} lines`);
    assert.ok(Math.max(...lines.map((l) => l.length)) <= 66, `${file} has a line that is too long for a phone`);
    if (/\.(m?js|tsx?)$/.test(file)) {
      const { parseDiagnostics } = ts.createSourceFile(file, code, ts.ScriptTarget.Latest);
      assert.deepEqual(parseDiagnostics.map((d) => d.messageText), [], file);
    }
    if (file.endsWith(".scss")) sass.compileString(code);
  }
});
