import assert from "node:assert/strict";
import { test } from "node:test";
import { roles, skills } from "../src/content/site.ts";
import { tools } from "../src/content/tools.ts";
import { around, jobTools, swipe, timelineStops } from "../src/lib/walk.ts";

const line = [
  { id: "new", tools: ["React", "SQL"] },
  { id: "empty", tools: [] },
  { id: "old", tools: ["React"] },
];
const stops = timelineStops(line);

test("the walk is every tool of every job, in the order of the page", () => {
  assert.deepEqual(stops, [{ tool: "React", job: "new" }, { tool: "SQL", job: "new" }, { tool: "React", job: "old" }]);
});

test("next stays in the job, then goes on to the next job that has tools", () => {
  assert.deepEqual(around(stops, stops[0]).next, stops[1]);
  assert.deepEqual(around(stops, stops[1]).next, stops[2]);
  assert.deepEqual(around(stops, stops[2]).previous, stops[1]);
});

test("the same tool at two jobs is two stops", () => {
  assert.equal(around(stops, { tool: "React", job: "new" }).previous, undefined);
  assert.deepEqual(around(stops, { tool: "React", job: "old" }).previous, { tool: "SQL", job: "new" });
});

test("it stops at both ends", () => {
  assert.equal(around(stops, stops[0]).previous, undefined);
  assert.equal(around(stops, stops[2]).next, undefined);
});

test("the position counts within the job, or in the whole list where there are no jobs", () => {
  const place = (list, at) => (({ position, total }) => [position, total])(around(list, at));
  assert.deepEqual(place(stops, stops[1]), [2, 2]);
  assert.deepEqual(place(stops, stops[2]), [1, 1]);
  const list = [{ tool: "A" }, { tool: "B" }, { tool: "C" }];
  assert.deepEqual(place(list, { tool: "C" }), [3, 3]);
});

test("a stop that is not on the walk is an error, not a wrong neighbour", () => {
  assert.throws(() => around(stops, { tool: "SQL", job: "old" }), /Not on the walk/);
});

test("on this site: from REST APIs at Yamaha Motor to JavaScript at Bluon, and no stop twice", () => {
  const real = timelineStops(roles.map((r) => ({ id: r.id, tools: jobTools(skills, tools, r.id) })));
  assert.deepEqual(around(real, { tool: "REST APIs", job: "yamaha" }).next, { tool: "JavaScript", job: "bluon" });
  assert.equal(new Set(real.map((s) => `${s.job}:${s.tool}`)).size, real.length);
  // Ways of working are not labels under a job.
  assert.ok(!real.some((s) => s.tool === "Mentoring"));
});

test("a swipe is clearly sideways: left is next, right is previous, anything else is nothing", () => {
  assert.equal(swipe(-80, 10), "next");
  assert.equal(swipe(80, -10), "previous");
  assert.equal(swipe(-20, 0), undefined); // a tap that slipped
  assert.equal(swipe(-80, 70), undefined); // scrolling at an angle
  assert.equal(swipe(0, 200), undefined);
});
