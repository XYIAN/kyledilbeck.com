import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";

// Runs scripts/uptime-check.sh against a local stand-in for the sites and for sendmail. Nothing leaves this computer.
const root = new URL("..", import.meta.url).pathname;
const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");

// What each path answers, request after request; the last answer repeats. "hang" never answers.
const answers = new Map();
let server, base;
before(async () => {
  server = createServer((req, res) => {
    const list = answers.get(req.url) ?? [200];
    const next = list.length > 1 ? list.shift() : list[0];
    if (next === "hang") return;
    res.writeHead(next, next === 301 ? { location: "/ok" } : {});
    res.end();
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.closeAllConnections();
  server.close();
});

function box(paths, { address = "alerts@example.test\n" } = {}) {
  answers.clear();
  const dir = mkdtempSync(join(tmpdir(), "kd-uptime-"));
  const mailLog = join(dir, "mail");
  writeFileSync(join(dir, "targets"), ["# a comment", "", ...paths.map((p) => base + p)].join("\n") + "\n");
  if (address !== null) writeFileSync(join(dir, "address"), address);
  writeFileSync(join(dir, "sendmail"), `#!/bin/bash\n{ echo "=== MAIL $*"; cat; } >> "${mailLog}"\nexit "\${STAND_IN_EXIT:-0}"\n`);
  chmodSync(join(dir, "sendmail"), 0o755);
  const run = (env = {}) =>
    new Promise((done) => {
      const child = spawn("bash", ["scripts/uptime-check.sh"], {
        cwd: root,
        env: {
          ...process.env,
          UPTIME_TARGETS: join(dir, "targets"),
          UPTIME_ADDRESS_FILE: join(dir, "address"),
          UPTIME_STATE: join(dir, "state"),
          UPTIME_SENDMAIL: join(dir, "sendmail"),
          UPTIME_RETRY_PAUSE: "0",
          UPTIME_TIMEOUT: "1",
          ...env,
        },
      });
      let out = "";
      child.stdout.on("data", (d) => (out += d));
      child.stderr.on("data", (d) => (out += d));
      child.on("close", (status) => done({ status, out }));
    });
  const ok = async (env) => {
    const r = await run(env);
    assert.equal(r.status, 0, r.out);
    return r;
  };
  const mails = () => read(mailLog).split("=== MAIL ").slice(1);
  return { dir, run, ok, mails };
}
const set = (path, ...list) => answers.set(path, list);

test("all up: no mail", async () => {
  const b = box(["/a", "/b"]);
  await b.ok();
  assert.equal(b.mails().length, 0);
});

test("a redirect to a page that answers counts as up", async () => {
  const b = box(["/moved"]);
  set("/moved", 301);
  await b.ok();
  assert.equal(b.mails().length, 0);
});

test("a blip (one failed check, then fine) sends nothing", async () => {
  const b = box(["/a"]);
  set("/a", 500, 200);
  await b.ok();
  assert.equal(b.mails().length, 0);
});

test("two failed checks: one mail with target, Pacific time and what was seen, and no repeat", async () => {
  const b = box(["/a", "/b"]);
  set("/a", 503);
  await b.ok();
  await b.ok();
  await b.ok();
  assert.equal(b.mails().length, 1);
  const [mail] = b.mails();
  assert.match(mail, /^To: alerts@example\.test$/m);
  assert.match(mail, /^Subject: Uptime: 1 down$/m);
  assert.ok(mail.includes(`DOWN ${base}/a`), mail);
  assert.match(mail, /\d{4}-\d\d-\d\d \d\d:\d\d P[SD]T/);
  assert.match(mail, /HTTP 503/);
  assert.ok(!mail.includes(`${base}/b`), mail);
});

test("back again: one mail, then quiet", async () => {
  const b = box(["/a"]);
  set("/a", 404);
  await b.ok();
  set("/a", 200);
  await b.ok();
  await b.ok();
  assert.equal(b.mails().length, 2);
  assert.match(b.mails()[1], /^Subject: Uptime: 1 back$/m);
  assert.ok(b.mails()[1].includes(`BACK ${base}/a`));
});

test("no answer in time is down, and the mail says so", async () => {
  const b = box(["/slow"]);
  set("/slow", "hang");
  await b.ok();
  assert.equal(b.mails().length, 1);
  assert.match(b.mails()[0], /no answer within 1 s/);
});

test("changes found in one run share one mail", async () => {
  const b = box(["/a", "/b", "/c"]);
  set("/a", 500);
  set("/b", 500);
  await b.ok();
  assert.equal(b.mails().length, 1);
  assert.match(b.mails()[0], /^Subject: Uptime: 2 down$/m);
});

test("never more than 6 mails in a day, however a site flaps, and the sixth says so", async () => {
  const b = box(["/a"]);
  for (let i = 0; i < 16; i++) {
    set("/a", i % 2 ? 200 : 500);
    await b.ok();
  }
  assert.equal(b.mails().length, 6);
  assert.match(b.mails()[5], /last mail for today/i);
  assert.doesNotMatch(b.mails()[4], /last mail for today/i);
});

test("what the limit held back is told on a new day", async () => {
  const b = box(["/a"]);
  set("/a", 500);
  await b.ok({ UPTIME_MAX_MAILS: "0" });
  assert.equal(b.mails().length, 0);
  writeFileSync(join(b.dir, "state/mails"), "2000-01-01 6\n");
  await b.ok();
  assert.equal(b.mails().length, 1);
});

test("a refused mail is tried again, and counts toward the limit", async () => {
  const b = box(["/a"]);
  set("/a", 500);
  assert.equal((await b.run({ STAND_IN_EXIT: "1" })).status, 1);
  await b.ok();
  await b.ok();
  assert.equal(b.mails().length, 2);
  assert.match(read(join(b.dir, "state/mails")), / 2$/m);
});

test("unreadable count of mails: nothing is sent", async () => {
  const b = box(["/a"]);
  set("/a", 500);
  mkdirSync(join(b.dir, "state"));
  writeFileSync(join(b.dir, "state/mails"), "nonsense\n");
  await b.ok();
  await b.ok();
  assert.equal(b.mails().length, 0);
});

test("notes that cannot be written: nothing is sent", async () => {
  const b = box(["/a"]);
  set("/a", 500);
  mkdirSync(join(b.dir, "state/mails"), { recursive: true });
  assert.equal((await b.run()).status, 1);
  assert.equal(b.mails().length, 0);
});

test("no address, or more than one line of it: stops without mail", async () => {
  for (const address of [null, "", "a@example.test\nBcc: b@example.test\n", "not an address\n"]) {
    const b = box(["/a"], { address });
    set("/a", 500);
    const r = await b.run();
    assert.equal(r.status, 2, `${JSON.stringify(address)} ${r.out}`);
    assert.equal(b.mails().length, 0);
  }
});

test("a run that is still going is not joined, but a stale lock does not stop the check for good", async () => {
  const b = box(["/a"]);
  set("/a", 500);
  mkdirSync(join(b.dir, "state/lock"), { recursive: true });
  await b.ok();
  assert.equal(b.mails().length, 0);
  const old = new Date(Date.now() - 3600_000);
  utimesSync(join(b.dir, "state/lock"), old, old);
  await b.ok();
  assert.equal(b.mails().length, 1);
  assert.ok(!existsSync(join(b.dir, "state/lock")));
});

test("the list of targets is the five public addresses, and no file of the check holds a mail address", () => {
  const targets = readFileSync(join(root, "scripts/uptime-targets.txt"), "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("#"));
  assert.deepEqual(targets, [
    "https://kyledilbeck.com/",
    "https://play.kyledilbeck.com/",
    "https://xyian.com/",
    "https://holistickas.com/",
    "https://mobile-salon.netlify.app/",
  ]);
  for (const file of ["scripts/uptime-check.sh", "scripts/uptime-targets.txt", "docs/uptime-check.md"]) {
    assert.doesNotMatch(readFileSync(join(root, file), "utf8"), /[\w.+-]+@[\w-]+\.[a-z]{2,}/i, file);
  }
});
