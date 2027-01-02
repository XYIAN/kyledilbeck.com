// The site's icon. Design: docs/icon-and-link-pictures.md. Run `npm run build` first.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import sharp from "sharp";
import { color } from "../src/lib/palette.ts";
import { drawIcons } from "../scripts/icons.mjs";

const out = (p) => new URL(`../out/${p.replace(/^\//, "").replace(/\?.*$/, "")}`, import.meta.url);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const light = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const TABS = { light: ["#ffffff", "#dee1e6"], dark: ["#202124", "#35363a"] };

/** Every pixel of a picture as [r, g, b, a]. */
async function pixels(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { ...info, at: (x, y) => [...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4)], all: Array.from({ length: info.width * info.height }, (_, i) => [...data.subarray(i * 4, i * 4 + 4)]) };
}

/** The pictures inside an .ico file. */
function inIco(ico) {
  assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2)], [0, 1]);
  return Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const at = 6 + i * 16;
    return { size: ico[at], png: ico.subarray(ico.readUInt32LE(at + 12), ico.readUInt32LE(at + 12) + ico.readUInt32LE(at + 8)) };
  });
}

/** How far the mark stands out from a tab bar at this size: over the pixels it covers by half or more, the middle one. */
async function standsOut(png, tab) {
  const seen = (await pixels(png)).all.filter(([, , , a]) => a >= 128);
  assert.ok(seen.length >= 20, `only ${seen.length} pixels are covered`);
  const over = seen.map(([r, g, b, a]) => contrast([r, g, b].map((v, i) => (v * a + rgb(tab)[i] * (255 - a)) / 255), rgb(tab))).sort((a, b) => a - b);
  return over[Math.floor(over.length / 2)];
}

/** A PNG with nothing in it but the picture. */
function onlyPicture(png, name) {
  const parts = [];
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) parts.push(png.toString("latin1", at + 4, at + 8));
  for (const part of parts) assert.ok(["IHDR", "PLTE", "tRNS", "pHYs", "IDAT", "IEND"].includes(part), `${name} carries ${part}`);
}

test("every page names the icons and the manifest, and the files are there", () => {
  for (const p of ["index.html", "portfolio/index.html", "portfolio/gatewright/index.html", "contact/index.html", "404.html"]) {
    const html = readFileSync(out(p), "utf8");
    const links = [...html.matchAll(/<link rel="(icon|apple-touch-icon|manifest)" href="([^"]+)"/g)].map(([, rel, href]) => `${rel} ${href.replace(/\?.*$/, "")}`);
    assert.deepEqual(links.sort(), ["apple-touch-icon /apple-icon.png", "icon /favicon.ico", "icon /icon.svg", "manifest /manifest.webmanifest"], p);
  }
  for (const f of ["favicon.ico", "icon.svg", "apple-icon.png"]) assert.ok(existsSync(out(f)), f);
});

test("the icon of the tab has no background, follows the tab bar, and holds nothing but the mark", async () => {
  const svg = readFileSync(out("icon.svg"), "utf8");
  assert.ok(svg.length < 5000, `${svg.length} characters`);
  assert.doesNotMatch(svg, /<(rect|image|metadata|title|desc|!--)|data:|xmlns:/);
  const [day, night] = [color("light", "text-primary"), color("dark", "accent-text")];
  assert.match(svg, new RegExp(`path\\{fill:${day}\\}@media\\(prefers-color-scheme:dark\\)\\{path\\{fill:${night}\\}\\}`));
  for (const [scheme, fill] of [["light", day], ["dark", night]])
    for (const size of [16, 32]) {
      const png = await sharp(Buffer.from(svg.replace(/<style>.*<\/style>/, `<style>path{fill:${fill}}</style>`))).resize(size, size).png().toBuffer();
      for (const [x, y] of [[0, 0], [size - 1, 0], [0, size - 1]]) assert.equal((await pixels(png)).at(x, y)[3], 0, "a corner is painted");
      for (const tab of TABS[scheme]) {
        const c = await standsOut(png, tab);
        assert.ok(c >= 4, `${size} px on ${tab}: ${c.toFixed(2)}`);
      }
    }
});

test("favicon.ico has three sizes without a background, and can be seen on both tab bars", async () => {
  const all = inIco(readFileSync(out("favicon.ico")));
  assert.deepEqual(all.map(({ size }) => size), [16, 32, 48]);
  for (const { size, png } of all) {
    onlyPicture(png, `favicon.ico ${size}`);
    const { width, height, at } = await pixels(png);
    assert.deepEqual([width, height, at(0, 0)[3]], [size, size, 0]);
    for (const tab of [...TABS.light, ...TABS.dark]) {
      const c = await standsOut(png, tab);
      assert.ok(c >= 2.4, `${size} px on ${tab}: ${c.toFixed(2)}`); // One blue for both kinds: no color reaches 4 on each.
    }
  }
});

test("the icons of a home screen stand on the theme's dark ground, and none is gold", async () => {
  const manifest = JSON.parse(readFileSync(out("manifest.webmanifest"), "utf8"));
  assert.equal(manifest.name, "Kyle Dilbeck");
  assert.equal(manifest.display, "browser");
  assert.deepEqual(manifest.icons.map((i) => `${i.src} ${i.sizes} ${i.purpose}`), ["/icons/icon-192.png 192x192 any", "/icons/icon-512.png 512x512 any", "/icons/maskable-512.png 512x512 maskable"]);
  const ground = rgb(color("dark", "page-background"));
  for (const [file, size] of [["apple-icon.png", 180], ...manifest.icons.map((i) => [i.src, parseInt(i.sizes)])]) {
    const png = readFileSync(out(file));
    onlyPicture(png, file);
    assert.ok(png.length < 30_000, `${file}: ${png.length} bytes`);
    const { width, height, at, all } = await pixels(png);
    assert.deepEqual([width, height], [size, size], file);
    assert.ok(all.every(([, , , a]) => a === 255), `${file} is clear somewhere`);
    assert.deepEqual(at(0, 0).slice(0, 3), ground, file);
    assert.ok(all.every(([r, , b]) => b >= r), `${file} has a warm color`);
    if (!file.includes("maskable")) continue;
    // Android may cut all but the circle in the middle, four fifths as wide as the icon.
    all.forEach((p, i) => {
      const [x, y] = [(i % size) + 0.5 - size / 2, Math.floor(i / size) + 0.5 - size / 2];
      if (Math.hypot(x, y) > size * 0.4) assert.ok(contrast(p, ground) < 1.1, "the mark reaches the part that may be cut off");
    });
  }
});

test("the icons in the repository are the ones the mark gives now", async () => {
  for (const [path, want] of await drawIcons()) {
    const have = readFileSync(new URL(`../${path}`, import.meta.url));
    if (path.endsWith(".svg")) { assert.equal(have.toString(), want.toString(), path); continue; }
    const parts = path.endsWith(".ico") ? [inIco(have), inIco(want)].map((all) => all.map((i) => i.png)) : [[have], [want]];
    for (const [i, png] of parts[0].entries()) {
      const [a, b] = [(await pixels(png)).all.flat(), (await pixels(parts[1][i])).all.flat()];
      assert.ok(a.reduce((sum, v, k) => sum + Math.abs(v - b[k]), 0) / a.length < 1, `${path} is old: npm run icons`);
    }
  }
});
