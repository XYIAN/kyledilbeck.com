// Keeps the tool popups honest: see docs/tool-popups.md. Reads the content files themselves.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import * as sass from "sass";
import ts from "typescript";
import { projects, roles, site, skills } from "../src/content/site.ts";
import { visits } from "../src/content/analytics-demo.ts";
import { mistakes, steps } from "../src/content/practice-demo.ts";
import { changes, places, plans } from "../src/content/delivery-demo.ts";
import { finds, shelf } from "../src/content/mongo-demo.ts";
import { books, questions } from "../src/content/sql-demo.ts";
import { requests } from "../src/content/rest-demo.ts";
import { parts, seconds } from "../src/content/speed-demo.ts";
import { sources, tools } from "../src/content/tools.ts";
import { copiesStep, threeCopies } from "../src/lib/copies.ts";

const names = skills.flatMap((s) => s.items);
const resume2025 = readFileSync(new URL("./resume-2025.txt", import.meta.url), "utf8");
const practice = skills.find((s) => s.group === "Practice").items;
const jobIds = roles.map((r) => r.id);

test("job ids are the agreed ones, and each is a link target on the page", () => {
  // Links and bookmarks use these. Add to the list; never rename or remove.
  assert.deepEqual(jobIds, ["cpt", "xyian", "yamaha", "bluon", "ikaun", "media-capital", "freelance", "dd"]);
  const home = readFileSync(new URL("../out/index.html", import.meta.url), "utf8");
  for (const id of jobIds) assert.equal(home.split(`id="job-${id}"`).length - 1, 1, `job-${id}`);
});

test("every tool is in the skills list, and each of its jobs exists and says where we know it from", () => {
  assert.ok(Object.keys(tools).length > 40, "tools not found");
  for (const [name, tool] of Object.entries(tools)) {
    assert.ok(names.includes(name), `${name} is not in the skills list`);
    for (const [job, source] of Object.entries(tool.jobs)) {
      assert.ok(jobIds.includes(job), `${name}: there is no job ${job}`);
      assert.ok(sources.includes(source), `${name} at ${job} has no known source: ${source}`);
    }
  }
});

test("a job that says \"resume\" has the tool in its own text", () => {
  // Where the text uses another word for it.
  const words = { "Next.js": /Next\.js/, "REST APIs": /REST services/, "Node.js": /Node/, "AI-agent workflows": /AI-agent/, "Technical writing": /[Ww]rote the|wiki/, "Team leadership": /Led|Managed/, Mentoring: /teaching/, "Web performance": /faster loading/ };
  // BigQuery is in the resume's Bluon entry, which this site shortens.
  for (const [name, { jobs }] of Object.entries(tools)) {
    for (const job of jobIds.filter((id) => jobs[id] === "resume" && !(name === "BigQuery" && id === "bluon"))) {
      const { title, summary = "", bullets } = roles.find((r) => r.id === job);
      const text = [title, summary, ...bullets].join("\n");
      assert.ok(words[name] ? words[name].test(text) : text.toLowerCase().includes(name.toLowerCase()), `${name} is not in the ${job} text`);
    }
  }
});

test("REST APIs, GitHub and the web's own languages are at every job, as Kyle said", () => {
  for (const name of ["REST APIs", "GitHub", "JavaScript", "HTML", "CSS / SCSS", "React"]) assert.deepEqual(jobIds.filter((id) => !tools[name]?.jobs[id]), [], name);
});

test("every popup has plain words, and says nothing about a job that its text does not", () => {
  for (const [name, { plain, examples = [], jobs, did = {} }] of Object.entries(tools)) {
    assert.ok(plain?.what && plain.mine, `${name} has no plain words`);
    if (!practice.includes(name)) assert.ok(examples.length >= 2, `${name} has ${examples.length} examples`);
    assert.equal(new Set(examples.map((e) => e.say)).size, examples.length, `${name}: two examples say the same`);
    for (const [job, { say, text, from }] of Object.entries(did)) {
      assert.ok(job in jobs, `${name}: ${job} is not one of its jobs`);
      assert.ok(from === "resume" || from === "Feb 2025 resume", `${name} at ${job}: ${from} has no words to copy`);
      const role = roles.find((r) => r.id === job);
      assert.match(say, /^[A-Z0-9].*\.$/, `${name} at ${job}: not a sentence`);
      if (from === "Feb 2025 resume") assert.ok(resume2025.includes(`\n${job}: ${text}\n`), `${name}: not a ${job} line of tests/resume-2025.txt: ${text}`);
      else assert.ok([role.summary ?? "", ...role.bullets].some((t) => t.includes(text)), `${name}: not in the ${job} text: ${text}`);
    }
  }
  assert.deepEqual(jobIds.filter((id) => !tools["REST APIs"].did[id]), []);
});

test("the SQL to try gives exactly the rows the popup shows", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE books (title TEXT, author TEXT, year INTEGER)");
  const add = db.prepare("INSERT INTO books VALUES (?, ?, ?)");
  for (const { title, author, year } of books) add.run(title, author, year);
  assert.ok(questions.length >= 3);
  for (const { ask, found: says, sql, columns, rows } of questions) {
    const found = db.prepare(sql).all().map((r) => Object.values(r));
    assert.deepEqual(rows.map((r) => [...r]), found, ask);
    assert.equal(columns.length, found[0].length, ask);
    assert.ok(says.startsWith(`${rows.length} `), `${ask}: says ${says}`);
  }
});

test("the MongoDB to try finds exactly one record with each filter, and no two have the same fields", () => {
  assert.ok(finds.length >= 3);
  for (const { ask, found, query, record } of finds) {
    // The filter in the line on the page, for example { kind: "film" }.
    const [, field, value] = query.match(/^db\.shelf\.find\(\{ (\w+): "([^"]+)" \}\)$/) ?? assert.fail(`${ask}: ${query}`);
    assert.deepEqual(shelf.filter((r) => r[field] === value), [record], ask);
    assert.ok(found.startsWith(`1 ${value} found`), found);
  }
  const fields = shelf.map((r) => Object.keys(r).sort().join());
  assert.equal(new Set(fields).size, shelf.length, "the point is that the fields differ");
});

test("the changes to try pass or fail the checks exactly as the popup says", () => {
  const passes = ({ code }) => {
    try {
      const total = new Function("prices", `return ${code}`)([2, 3]);
      return total === 5 ? ["Passed", "Passed", "Can go live"] : ["Passed", "Failed", "Stays out"];
    } catch (error) {
      assert.ok(error instanceof ReferenceError, String(error));
      return ["Failed", "Not run", "Stays out"];
    }
  };
  assert.equal(new Set(changes.map((c) => c.rows.map((r) => r[1]).join())).size, 3, "three different endings");
  for (const change of changes) assert.deepEqual(change.rows.map((r) => r[1]), passes(change), change.ask);
});

test("Terraform's last line counts what the rows say", () => {
  assert.ok(plans.length >= 3);
  for (const { ask, rows, code } of plans) {
    const count = (...words) => rows.filter((r) => words.includes(r[1])).length;
    const again = count("Deleted and made again");
    assert.equal(code, `Plan: ${count("Added") + again} to add, ${count("Changed")} to change, ${count("Deleted") + again} to destroy.`, ask);
  }
});

test("stopped copies are always replaced, also when one starts and another stops at the same moment", () => {
  const all = [{ stop: 1 }, { start: 4 }, { stop: 0 }, { start: 5 }].reduce(copiesStep, threeCopies);
  assert.deepEqual(all.slots, [{ n: 5, running: true }, { n: 4, running: true }, { n: 3, running: true }]);
  assert.match(all.said, /^Copy 5 took its place\. 3 copies are running\.$/);
  // A second press on the same place does nothing, and so does the start of a copy that is not there.
  const once = copiesStep(threeCopies, { stop: 1 });
  assert.equal(copiesStep(once, { stop: 1 }), once);
  assert.equal(copiesStep(once, { start: 9 }), once);
  assert.match([{ stop: 0 }, { stop: 1 }, { stop: 2 }].reduce(copiesStep, threeCopies).said, /site is down/);
});

test("GA4's rows are what the line of code sends, with only the details Google documents and never a name", () => {
  const details = { page_view: { page_title: "Which page" }, search: { search_term: "Which word" }, share: { method: "How", item_id: "Which book" } };
  assert.ok(visits.length >= 3);
  for (const { ask, code, rows } of visits) {
    const sent = [];
    new Function("gtag", code)((...a) => sent.push(a));
    assert.equal(sent.length, 1, ask);
    const [kind, event, params] = sent[0];
    assert.equal(kind, "event");
    assert.deepEqual(rows, [["Google's name for it", event], ...Object.entries(params).map(([k, v]) => [details[event][k], v]), ["Your name", "Not sent"]], ask);
  }
});

test("the slow page takes the time its size needs, and every switch saves some", () => {
  assert.equal(Math.round(seconds([])), 23);
  assert.equal(Math.round(seconds(parts)), 2);
  for (const part of parts) assert.ok(seconds([]) - seconds([part]) > 3, part.ask);
});

test("the change to review: stopped after each step, what is left is what the popup says", async () => {
  const left = async (order, last) => {
    const lists = new Set(["old-orders"]);
    const store = { remove: async (name) => lists.delete(name), save: async (name, list) => { assert.ok(list); lists.add(name); } };
    const code = order.slice(0, order.indexOf(last) + 1).map((s) => s.code).join("\n");
    await new Function("store", "readOrders", `return (async () => { ${code} })()`)(store, async () => ["an order"]);
    return lists;
  };
  assert.equal(steps.length, 3);
  for (const step of steps) {
    const [name] = await left(steps, step);
    const says = { "old-orders": "The old list is there", "new-orders": "The new list is there" }[name] ?? "No list is there";
    assert.equal(step.rows.find((r) => r[0] === "If it stops after this")[1], says, step.ask);
  }
  // The advice holds: saved first and deleted last, there is always a list.
  const [read, remove, save] = steps;
  for (const step of [read, save, remove]) assert.ok((await left([read, save, remove], step)).size > 0, step.ask);
  assert.deepEqual(steps.filter((s) => s.found.startsWith("This is the risky step")), [remove]);
});

test("every one of the agent's mistakes is stopped by a switch of its own", () => {
  assert.equal(mistakes.length, 3);
  assert.equal(new Set(mistakes.map((m) => m.id)).size, 3);
});

test("a program to try works only where nothing is missing", () => {
  assert.ok(places.length >= 3);
  for (const { ask, rows, found } of places) assert.equal(found.startsWith("It works"), !rows.some((r) => r[1] === "Missing"), ask);
});

test("the answers to try are what a real server would say", () => {
  for (const { id, request, status } of requests) assert.match(`${request} ${status}`, { get: /^GET \/books\/\d+ 200$/, add: /^POST \/books 201$/, missing: /^GET \/books\/\d+ 404$/ }[id]);
  assert.deepEqual(requests.map((r) => r.id), ["get", "add", "missing"]);
});

test("what the popups say about this site is true of this repository", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const installed = { ...pkg.dependencies, ...pkg.devDependencies };
  const workflows = readdirSync(new URL("../.github/workflows/", import.meta.url));
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const proof = {
    // Checks on every change, and no workflow that puts anything live.
    "AI-agent workflows": workflows.join() === "ci.yml" && ci.includes("pull_request") && !/deploy|ftp|ssh /i.test(ci),
    "Technical writing": readdirSync(new URL("../docs/", import.meta.url)).includes("tool-popups.md"),
    TypeScript: "typescript" in installed,
    React: "react" in installed,
    "Next.js": "next" in installed,
    "Tailwind CSS": "tailwindcss" in installed,
    "CSS / SCSS": "sass" in installed,
    HTML: readFileSync(new URL("../src/components/Details.tsx", import.meta.url), "utf8").includes("<dialog"),
    GitHub: site.codeUrl === "https://github.com/XYIAN/kyledilbeck.com",
    GA4: /allow_google_signals: false/.test(readFileSync(new URL("../src/lib/analytics.ts", import.meta.url), "utf8")) && /globalPrivacyControl/.test(readFileSync(new URL("../src/lib/analytics.ts", import.meta.url), "utf8")),
    "Google Search Console": readFileSync(new URL("../out/sitemap.xml", import.meta.url), "utf8").includes("<loc>https://kyledilbeck.com/portfolio/</loc>"),
    "Web performance": /output: "export"/.test(readFileSync(new URL("../next.config.ts", import.meta.url), "utf8")),
    "GitHub Actions": ci.includes("pull_request"),
  };
  assert.deepEqual(Object.keys(tools).filter((n) => tools[n].here).sort(), Object.keys(proof).sort(), "a claim has no proof here");
  for (const [name, ok] of Object.entries(proof)) assert.ok(ok, `${name} is not used here`);
});

test("portfolio sites named in a popup link to their public code", () => {
  const named = new Set(Object.values(tools).flatMap((t) => t.projects ?? []));
  assert.ok(named.size > 0);
  for (const name of named) assert.match(projects.find((p) => p.name === name)?.source ?? "", /^https:\/\/github\.com\/XYIAN/, name);
});

test("every tool has content and at least one job", () => {
  assert.deepEqual(names.filter((n) => !(n in tools)), []);
  assert.deepEqual(names.filter((n) => Object.keys(tools[n].jobs).length === 0), []);
});

test("every tool outside Practice has its own short code samples, and no file is left over", () => {
  const dir = new URL("../content/samples/", import.meta.url);
  const samples = (n) => tools[n].examples?.map((e) => e.sample) ?? [];
  assert.deepEqual(names.filter((n) => samples(n).length === 0), practice);
  const used = names.flatMap(samples);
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
