// The portfolio cards and their order. Design: docs/portfolio-plan.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inOrder, projects, viewsOf } from "../src/content/projects.ts";

const names = (list) => inOrder(list).map((p) => p.name).join(" ");

test("featured cards come first, whatever their rank and date", () => {
  assert.equal(names([{ name: "a", rank: 1, released: "2026-12" }, { name: "b", featured: true }]), "b a");
});

test("then the lower rank, and a card without a rank after those with one", () => {
  assert.equal(names([{ name: "none", released: "2026-12" }, { name: "ten", rank: 10 }, { name: "two", rank: 2 }]), "two ten none");
  assert.equal(names([{ name: "none", featured: true }, { name: "two", featured: true, rank: 2 }]), "two none");
});

test("then the newer release, and a card without a date last", () => {
  assert.equal(names([{ name: "none" }, { name: "old", released: "2025-12" }, { name: "new", released: "2026-02" }]), "new old none");
});

test("cards that are equal stay as they are in the file, and the list itself is not changed", () => {
  const list = [{ name: "c" }, { name: "a" }, { name: "b", rank: 1 }];
  assert.equal(names(list), "b c a");
  assert.equal(list.map((p) => p.name).join(" "), "c a b");
});

test("every card has what the page needs", () => {
  const thisMonth = new Date().toISOString().slice(0, 7);
  for (const p of projects) {
    assert.ok(["client", "own"].includes(p.category), `${p.name}: category`);
    if (p.released !== undefined) assert.ok(/^\d{4}-(0[1-9]|1[0-2])$/.test(p.released) && p.released <= thisMonth, `${p.name}: released ${p.released}`);
    if (p.rank !== undefined) assert.ok(Number.isInteger(p.rank) && p.rank > 0, `${p.name}: rank ${p.rank}`);
    assert.ok(p.name.length <= 18, `${p.name}: the name is too long`);
    assert.ok(p.kind.length <= 20, `${p.name}: the label is too long`);
    assert.ok(p.blurb.length <= 130, `${p.name}: the text has ${p.blurb.length} characters`);
  }
  const twice = (list) => list.filter((x, i) => list.indexOf(x) !== i);
  assert.deepEqual(twice(projects.map((p) => p.name)), []);
  assert.deepEqual(twice(projects.flatMap((p) => p.rank ?? [])), [], "a rank is used twice");
  const featured = projects.filter((p) => p.featured).length;
  assert.ok(featured >= 1 && featured <= 4, `${featured} cards are featured`);
});

test("every card has a back, and its extra pictures are there, small, and described", () => {
  for (const p of projects) {
    assert.ok(p.back?.length > 20 && p.back.length <= 110, `${p.name}: the back has ${p.back?.length} characters`);
    for (const { file, alt } of p.pictures ?? []) {
      const picture = readFileSync(new URL(`../public/images/projects/${file}`, import.meta.url));
      assert.ok(picture.length <= 60_000, `${file}: ${picture.length} bytes`);
      assert.ok(alt.length > 10, `${file}: alt`);
    }
  }
});

test("the page shows every card, Kyle's four featured ones first, then the newest", () => {
  const page = readFileSync(new URL("../out/portfolio/index.html", import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
  const titles = [...page.matchAll(/<h2 class="title work-title" tabindex="-1">([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
  assert.deepEqual(titles, ["Gatewright", "Motion Lab", "Mumbo Beatz", "Juan Ruiz Sourcing", "Pharos", "Beak Mode", "XY Color Lab", "Bluon", "Open source"]);
});

test("the page opens on the featured cards, and no button can lead to an empty list", () => {
  const cards = [{ name: "a", category: "own", featured: true }, { name: "b", category: "client" }, { name: "c", category: "own" }];
  const seen = (list) => viewsOf(list).map((v) => `${v.name}: ${v.cards.map((i) => list[i].name).join(" ")}`);
  assert.deepEqual(seen(cards), ["Featured: a", "All: a b c", "Client sites: b", "My own work: a c"]);
  assert.deepEqual(seen(cards.filter((c) => c.category === "own")), ["Featured: a", "All: a c", "My own work: a c"]);
  assert.deepEqual(seen([{ name: "b", category: "client" }]), ["All: b", "Client sites: b"]);
  assert.deepEqual(viewsOf(inOrder(projects)).map((v) => [v.id, v.cards.length]), [["featured", 4], ["all", 9], ["client", 3], ["own", 6]]);
});
