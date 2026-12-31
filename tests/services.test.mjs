import assert from "node:assert/strict";
import { test } from "node:test";
import { serviceDetails } from "../src/content/service-details.ts";
import { projects } from "../src/content/projects.ts";
import { examples, roles, services } from "../src/content/site.ts";

test("every What I do card opens on one or two real examples, word for word from the job's own text", () => {
  assert.deepEqual(Object.keys(serviceDetails), services.map((s) => s.id));
  for (const [id, detail] of Object.entries(serviceDetails)) {
    assert.ok(detail.examples.length >= 1 && detail.examples.length <= 2, id);
    for (const { job, text } of detail.examples) {
      const role = roles.find((r) => r.id === job);
      assert.ok([role.summary, ...role.bullets].includes(text), `${id}: not in the ${job} text: ${text}`);
    }
    for (const name of detail.projects ?? []) assert.ok(projects.some((p) => p.name === name), `${id}: ${name}`);
    if (detail.repo) assert.ok(examples.some((e) => e.tool === detail.repo), `${id}: ${detail.repo}`);
  }
});
