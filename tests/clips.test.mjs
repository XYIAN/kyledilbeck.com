// The clips on the project cards. Design: docs/clip-cards.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inOrder, projects } from "../src/content/projects.ts";

const clips = projects.flatMap((p) => ("clip" in p.picture ? [p.picture.clip] : []));
const file = (name) => readFileSync(new URL(`../out/clips/${name}`, import.meta.url));

test("every clip is small, silent, and can start before it is all there", () => {
  assert.ok(clips.length > 0);
  for (const name of clips) {
    const [mp4, webm, still] = [file(`${name}.mp4`), file(`${name}.webm`), file(`${name}.webp`)];
    for (const clip of [mp4, webm]) assert.ok(clip.length <= 1_000_000, `${name}: ${clip.length} bytes`);
    assert.ok(still.length <= 40_000, `${name}: the still has ${still.length} bytes`);
    assert.ok(mp4.includes("avc1"), `${name}.mp4 is not H.264`);
    assert.ok(mp4.indexOf("moov") < mp4.indexOf("mdat"), `${name}.mp4 has its index at the end`);
    assert.ok(!mp4.includes("soun"), `${name}.mp4 has a sound track`);
    assert.ok(webm.includes("V_VP9") && !webm.includes("A_OPUS") && !webm.includes("A_VORBIS"), `${name}.webm`);
  }
});

test("a build without an address says so and leads to no other site", () => {
  const page = readFileSync(new URL("../out/portfolio/index.html", import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
  const cards = page.split("<li ").filter((c) => c.includes("work-card"));
  assert.equal(cards.length, projects.length);
  inOrder(projects).forEach((p, i) => {
    assert.ok(cards[i].includes(p.name));
    assert.equal(cards[i].includes("Private build, shown on request"), !p.href && !p.page?.live, p.name);
    const [link, ...others] = [...cards[i].split("</li>")[0].matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(link, p.page ? `/portfolio/${p.page.slug}/` : p.href, p.name);
    assert.deepEqual(others, [], p.name);
  });
});
