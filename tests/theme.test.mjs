// Theme rules from xy-standards user-interface/theming-and-styling.md, checked for every theme.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import * as sass from "sass";

const root = join(import.meta.dirname, "..");
const css = sass.compile(join(root, "src/styles/index.scss")).css;

const toHex = (v) => {
  const rgb = v.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  return rgb ? `#${rgb.slice(1).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}` : v;
};
const declarations = (block) => Object.fromEntries([...block.matchAll(/(--(?!when-)[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], toHex(m[2].trim())]));
const themes = Object.fromEntries([...css.matchAll(/:root\[data-theme=([\w-]+)\]\s*\{([^}]*)\}/g)].map((m) => [m[1], declarations(m[2])]));

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("every palette file is a registered theme, with the same tokens, all as plain hex", () => {
  const files = readdirSync(join(root, "src/styles/themes/palettes")).map((f) => f.replace(/^_|\.scss$/g, ""));
  assert.ok(files.length >= 2, "no palettes found");
  assert.deepEqual(Object.keys(themes).sort(), files.sort());
  const names = Object.keys(themes[files[0]]).sort();
  for (const [id, t] of Object.entries(themes)) {
    assert.deepEqual(Object.keys(t).sort(), names, `${id} has a different set of tokens`);
    for (const [name, value] of Object.entries(t)) assert.match(value, /^#[0-9a-f]{6}$/i, `${id} ${name}: ${value}`);
  }
});

test("every theme passes the contrast rules", () => {
  const pairs = [
    ["--text-primary", "--page-background", 4.5],
    ["--text-primary", "--surface-card", 4.5],
    ["--text-primary", "--surface-accent", 4.5],
    ["--text-secondary", "--page-background", 4.5],
    ["--text-secondary", "--surface-card", 4.5],
    ["--text-secondary", "--surface-accent", 4.5],
    ["--accent-text", "--page-background", 4.5],
    ["--accent-text", "--surface-card", 4.5],
    ["--primary-text", "--primary", 4.5],
    ["--primary-text", "--primary-hover", 4.5],
    ["--header-fg", "--header-bg", 4.5],
    ["--accent-text", "--header-bg", 4.5],
    ["--focus-ring", "--page-background", 3],
    ["--warp-star", "--warp-veil", 7],
    ["--warp-glow", "--warp-veil", 4.5],
    ["--surface-card", "--page-background", 1.1],
  ];
  for (const [id, t] of Object.entries(themes)) {
    for (const [a, b, min] of pairs) {
      const got = contrast(t[a], t[b]);
      assert.ok(got >= min, `${id}: ${a} on ${b} is ${got.toFixed(2)}:1, needs ${min}:1`);
    }
  }
});

test("colours are written only in the palettes, and nothing uses inline styles", () => {
  const files = readdirSync(join(root, "src"), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && /\.(tsx?|s?css)$/.test(f.name))
    .map((f) => join(f.parentPath, f.name));
  assert.ok(files.length > 20, "source files not found");
  for (const file of files) {
    const name = relative(root, file);
    if (name.startsWith("src/styles/themes/palettes/")) continue;
    const code = readFileSync(file, "utf8").replace("@return rgb(", "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");
    assert.doesNotMatch(code, /#[0-9a-f]{3}(?:[0-9a-f]{3}(?:[0-9a-f]{2})?)?\b|\b(?:rgb|hsl|oklch|oklab|lab|lch)a?\(/i, `${name} has a colour literal`);
    // The link pictures are drawn at build time and know no stylesheet. Their colors come from the palette all the same.
    if (name !== "src/lib/share.tsx" && !name.endsWith("share.jpg/route.tsx")) assert.doesNotMatch(code, /\bstyle=\{/, `${name} has an inline style`);
    assert.doesNotMatch(code, /(?:bg|text|border|ring)-(?:background|surface|foreground|muted|line|accent)\b/, `${name} uses a removed colour utility`);
  }
});

test("every token that is used is defined", () => {
  const defined = new Set([...css.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
  const fromFonts = new Set(["--font-geist-sans", "--font-geist-mono"]);
  for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(defined.has(name) || fromFonts.has(name), `${name} is not defined`);
});

test("the buttons offer every registered theme but the hidden one, a dark and a light per colour, with the defaults in blue", () => {
  const source = readFileSync(join(root, "src/lib/theme.ts"), "utf8");
  const pairs = [...source.matchAll(/(\w+): \{ dark: "([\w-]+)", light: "([\w-]+)" \}/g)].map((m) => m.slice(1));
  const pair = pairs.find(([color]) => color === "blue")?.slice(1);
  const registry = readFileSync(join(root, "src/styles/themes/_registry.scss"), "utf8");
  assert.deepEqual(pair, ["dark", "light"].map((m) => registry.match(new RegExp(`\\$default-${m}: "([\\w-]+)"`))?.[1]));
  const mode = (id) => css.match(new RegExp(`data-theme=${id}\\]\\s*\\{\\s*color-scheme: (\\w+)`))?.[1];
  for (const [, dark, light] of pairs) assert.deepEqual([dark, light].map(mode), ["dark", "light"]);
  assert.deepEqual(pairs.flatMap((p) => p.slice(1)).sort(), [...Object.keys(themes)].filter((id) => id !== "terminal").sort());
  // Hidden also means never remembered: the script in <head> must not know it.
  assert.doesNotMatch(source.slice(0, source.indexOf("export function showHiddenTheme")), /terminal/);
});
