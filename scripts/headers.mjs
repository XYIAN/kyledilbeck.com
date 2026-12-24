// Reads every place the repository defines response headers for the deployed site, so the test
// server applies exactly what Netlify will, and a test can check no header is defined twice.
// Sources: public/_headers (copied to out/_headers by the build) and [[headers]] in netlify.toml.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const repo = join(import.meta.dirname, "..");

/** Netlify `_headers` syntax: a path line, then indented `Name: value` lines. */
export function parseHeadersFile(text, source = "_headers") {
  const rules = [];
  let current = null;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) rules.push((current = { source, pattern: line.trim(), headers: {} }));
    else if (current) {
      const i = line.indexOf(":");
      current.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return rules;
}

/** The `[[headers]]` tables of netlify.toml (for = "...", then [headers.values] key = "value"). */
export function parseNetlifyToml(text, source = "netlify.toml") {
  const rules = [];
  let current = null;
  let inValues = false;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) continue;
    if (line === "[[headers]]") {
      rules.push((current = { source, pattern: "", headers: {} }));
      inValues = false;
    } else if (line === "[headers.values]") inValues = !!current;
    else if (line.startsWith("[")) {
      current = null;
      inValues = false;
    } else if (current) {
      const m = line.match(/^("?)([^"=]+)\1\s*=\s*"((?:[^"\\]|\\.)*)"$/);
      if (!m) continue;
      if (!inValues && m[2].trim() === "for") current.pattern = m[3];
      else if (inValues) current.headers[m[2].trim()] = m[3];
    }
  }
  return rules;
}

/** All header rules the deployed site gets from this repository. */
export function allHeaderRules({ headersFile = join(repo, "public", "_headers"), toml = join(repo, "netlify.toml") } = {}) {
  const read = (p) => {
    try {
      return readFileSync(p, "utf8");
    } catch {
      return "";
    }
  };
  return [...parseHeadersFile(read(headersFile)), ...parseNetlifyToml(read(toml))];
}

export const matches = (pattern, path) => (pattern.endsWith("*") ? path.startsWith(pattern.slice(0, -1)) : path === pattern);

/**
 * Headers for one request path. Where several rules set the same header, the values are joined
 * with ", " (how HTTP combines repeated headers), so a duplicate shows up in the tests.
 */
export function headersFor(rules, path) {
  const out = {};
  for (const r of rules.filter((r) => matches(r.pattern, path))) {
    for (const [name, value] of Object.entries(r.headers)) {
      const key = Object.keys(out).find((k) => k.toLowerCase() === name.toLowerCase()) ?? name;
      out[key] = key in out ? `${out[key]}, ${value}` : value;
    }
  }
  return out;
}

/** Header names that more than one rule sets for some path, with where. */
export function duplicateHeaders(rules, paths) {
  const dups = [];
  for (const path of paths) {
    const seen = new Map();
    for (const r of rules.filter((r) => matches(r.pattern, path))) {
      for (const name of Object.keys(r.headers)) {
        const k = name.toLowerCase();
        if (seen.has(k)) dups.push(`${path}: ${name} in ${seen.get(k)} and ${r.source} (${r.pattern})`);
        else seen.set(k, `${r.source} (${r.pattern})`);
      }
    }
  }
  return dups;
}
