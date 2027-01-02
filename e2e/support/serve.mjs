// Minimal static server for the exported site in `out/`, used only by the Playwright tests.
// It mimics a static host: /path/ serves /path/index.html, unknown paths get 404.html, and the
// header rules from _headers and netlify.toml are applied.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { allHeaderRules, headersFor } from "../../scripts/headers.mjs";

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
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

async function file(path) {
  try {
    const s = await stat(path);
    return s.isDirectory() ? file(join(path, "index.html")) : path;
  } catch {
    return null;
  }
}

// Applies every header rule the repository gives the deployed site: out/_headers (from
// public/_headers) and [[headers]] in netlify.toml. See scripts/headers.mjs.
const rules = allHeaderRules({ headersFile: join(root, "_headers") });

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const safe = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  const found = await file(join(root, safe));
  const path = found ?? join(root, "404.html");
  const extra = headersFor(rules, url.pathname);
  const body = await readFile(path);
  const headers = { ...extra, "content-type": types[extname(path)] ?? "application/octet-stream", "accept-ranges": "bytes" };
  // Safari plays a film only from a server that answers for a part of it, as Apache does.
  const range = found && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (range && Number(range[1]) < body.length) {
    const [from, to] = [Number(range[1]), Math.min(range[2] ? Number(range[2]) : Infinity, body.length - 1)];
    res.writeHead(206, { ...headers, "content-range": `bytes ${from}-${to}/${body.length}` });
    res.end(body.subarray(from, to + 1));
    return;
  }
  res.writeHead(found ? 200 : 404, headers);
  res.end(body);
}).listen(port, "127.0.0.1");
