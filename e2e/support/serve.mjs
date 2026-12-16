// Minimal static server for the exported site in `out/`, used only by the Playwright tests.
// It mimics a static host: /path/ serves /path/index.html, unknown paths get 404.html, and the
// rules in _headers are applied.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..", "..", "out");
const port = Number(process.env.PORT ?? 4174);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};

async function file(path) {
  try {
    const s = await stat(path);
    return s.isDirectory() ? file(join(path, "index.html")) : path;
  } catch {
    return null;
  }
}

// Applies the headers from out/_headers the way Netlify does (path patterns with a trailing *).
async function headerRules() {
  const rules = [];
  let current = null;
  const text = await readFile(join(root, "_headers"), "utf8").catch(() => "");
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) rules.push((current = { pattern: line.trim(), headers: {} }));
    else if (current) {
      const i = line.indexOf(":");
      current.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return rules;
}
const rules = await headerRules();
const matches = (pattern, path) =>
  pattern.endsWith("*") ? path.startsWith(pattern.slice(0, -1)) : path === pattern;

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const safe = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  const found = await file(join(root, safe));
  const path = found ?? join(root, "404.html");
  const extra = Object.assign({}, ...rules.filter((r) => matches(r.pattern, url.pathname)).map((r) => r.headers));
  res.writeHead(found ? 200 : 404, { ...extra, "content-type": types[extname(path)] ?? "application/octet-stream" });
  res.end(await readFile(path));
}).listen(port, "127.0.0.1");
