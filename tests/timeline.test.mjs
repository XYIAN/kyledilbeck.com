import assert from "node:assert/strict";
import { test } from "node:test";
import { roles } from "../src/content/site.ts";
import { spans, toMonths } from "../src/lib/timeline.ts";

const now = new Date("2026-12-23T00:00:00Z");

test("bars sit where the dates say, on a line from the first year to now", () => {
  const { firstYear, spans: s } = spans([{ start: "Jan 2025", end: "Present" }, { start: "Jan 2017", end: "Dec 2021" }, { start: "2017", end: "2017" }], now);
  assert.equal(firstYear, 2017);
  // 2017 to 2026 is ten full years, so a year is 10%.
  assert.deepEqual(s, [{ from: 80, width: 20 }, { from: 0, width: 50 }, { from: 0, width: 10 }]);
});

test("every job on the site fits on the line and is wide enough to see", () => {
  const { firstYear, spans: s } = spans(roles, now);
  assert.equal(firstYear, 2016);
  s.forEach(({ from, width }, i) => {
    assert.ok(from >= 0 && from + width <= 100.1 && width >= 2, `${roles[i].company}: ${from} + ${width}`);
  });
});

test("a date it cannot read stops the build instead of drawing a wrong bar", () => {
  for (const d of ["July 2025", "Foo 2025", "soon", ""]) assert.throws(() => toMonths(d, "start", now), /Unreadable date/);
});

test("a job's large figure is a number from that job's own text", () => {
  const withFigure = roles.filter((r) => r.figure);
  assert.ok(withFigure.length >= 4);
  for (const { figure, bullets, summary, company } of withFigure) {
    const number = figure.value.replace("+", "");
    const text = [summary, ...bullets].join(" ");
    const pattern = figure.value.endsWith("+") ? new RegExp(`(?<!\\d)${number}\\+|more than ${number}(?!\\d)`) : new RegExp(`(?<![\\d.])${number}(?![\\d+])`);
    assert.match(text, pattern, company);
  }
});
