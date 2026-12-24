import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { activeDays, calendarPaths } from "../src/lib/calendar.ts";

const github = JSON.parse(readFileSync(new URL("../src/content/github.json", import.meta.url), "utf8"));

test("the calendar puts each day in its week and weekday", () => {
  // 1 January 2025 was a Wednesday, so the fifth day is the Sunday that starts the next column.
  const { width, height, paths } = calendarPaths("2025-01-01", "10004");
  assert.equal(paths[1], "M0 39h10v10h-10z");
  assert.equal(paths[4], "M13 0h10v10h-10z");
  assert.deepEqual([width, height, activeDays("10004")], [23, 88, 2]);
});

test("the GitHub figures are complete, public and passing", () => {
  assert.match(github.levels, /^[0-4]{365}$/);
  assert.equal((Date.parse(github.takenOn) - Date.parse(github.firstDay)) / 864e5, 364);
  assert.ok(github.repos.length >= 3);
  for (const r of github.repos) {
    assert.match(r.href, /^https:\/\/github\.com\/(XYIAN|XYIANSoftware)\//);
    assert.ok(r.commits > 0 && r.ci.href.startsWith(r.href) && r.ci.passedOn <= github.takenOn, r.name);
  }
  const html = readFileSync(new URL("../out/index.html", import.meta.url), "utf8").replaceAll("<!-- -->", "");
  assert.ok(html.includes(`Active on ${activeDays(github.levels)} of the last 365 days`));
});
