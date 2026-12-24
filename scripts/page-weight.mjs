// What the browser must fetch to show the exported home page, compressed the way a server sends it.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const out = new URL("../out/", import.meta.url);
const gz = (path) => gzipSync(readFileSync(new URL(`.${path}`, out))).length;

export function pageWeight(path = "/index.html") {
  const html = readFileSync(new URL(`.${path}`, out), "utf8");
  // Scripts for browsers without modules are not fetched by anyone this site supports.
  const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0]).filter((s) => !/nomodule/i.test(s));
  const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map((m) => m[0]);
  const files = (tags, attr) => [...new Set(tags.map((t) => t.match(new RegExp(`${attr}="(/[^"?]+)`))?.[1]).filter(Boolean))];
  const kb = (bytes) => Math.round(bytes / 1024);
  const sum = (paths) => kb(paths.reduce((n, p) => n + gz(p), 0));
  return { html: kb(gz(path)), css: sum(files(styles, "href")), js: sum(files(scripts, "src")) };
}
