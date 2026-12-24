import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

// Runs scripts/hostgator.sh against a stand-in for `ssh`, which logs every call and runs the server's part in a folder here.
// `opening` is what the stand-in does with the first connection; later calls reuse it.
function run(opening, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), "kd-deploy-"));
  mkdirSync(join(dir, "home/new.kyledilbeck.com"), { recursive: true });
  const log = join(dir, "log");
  writeFileSync(log, "");
  writeFileSync(
    join(dir, "ssh"),
    `#!/bin/bash
case " $* " in
  *" -M "*) echo open >> "${log}"; n=$(grep -c open "${log}"); ${opening} ;;
  *" -O exit "*) echo close >> "${log}" ;;
  *) echo run >> "${log}"; cd "${dir}/home"; HOME="${dir}/home" exec bash -s ;;
esac
`,
  );
  chmodSync(join(dir, "ssh"), 0o755);
  const result = spawnSync("bash", ["scripts/hostgator.sh", "rehearsal", "status"], {
    cwd: new URL("..", import.meta.url).pathname,
    encoding: "utf8",
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, SSH_PAUSES: "0 0.1 0.1", ...env },
  });
  return { ...result, calls: readFileSync(log, "utf8").trim().split("\n") };
}

test("a deploy step uses one connection and closes it", () => {
  const { status, stdout, calls } = run("exit 0");
  assert.equal(status, 0);
  assert.match(stdout, /serving: what was there before/);
  assert.deepEqual(calls, ["open", "run", "close"]);
});

test("a refused connection is tried again", () => {
  const { status, calls } = run("[ $n -ge 3 ] || exit 255");
  assert.equal(status, 0);
  assert.deepEqual(calls, ["open", "open", "open", "run", "close"]);
});

test("without a connection it stops and runs nothing on the server", () => {
  const { status, stderr, calls } = run("exit 255");
  assert.equal(status, 1);
  assert.match(stderr, /STOP: no connection/);
  assert.ok(!calls.includes("run"));
});

test("a connection that hangs is cut off", () => {
  const { status, calls } = run("exec sleep 30", { SSH_PAUSES: "0", SSH_LIMIT: "1" });
  assert.equal(status, 1);
  assert.ok(!calls.includes("run"));
});
