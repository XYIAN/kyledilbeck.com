import assert from "node:assert/strict";
import { test } from "node:test";
import { warpSpeed } from "../src/warp/warp.ts";

test("the jump starts and ends still, never runs backwards, and is over within five seconds", () => {
  assert.equal(warpSpeed(0), 0);
  assert.equal(warpSpeed(700), 1);
  for (let ms = 0; ms <= 6000; ms += 10) {
    const v = warpSpeed(ms);
    assert.ok(v >= 0 && v <= 1, `${ms} ms: ${v}`);
    if (ms >= 5000) assert.equal(v, 0);
    // No jerk: a frame never changes the speed by more than a tenth.
    assert.ok(Math.abs(warpSpeed(ms + 16) - v) < 0.1, `${ms} ms`);
  }
});
