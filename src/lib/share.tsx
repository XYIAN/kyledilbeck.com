import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";
import sharp from "sharp";
import { markSvg } from "@/content/mark";
import { inOrder, projects } from "@/content/projects";
import { shareSize } from "@/lib/metadata";
import { color } from "@/lib/palette";

// What the link pictures have in common. Made at build time. Design: docs/icon-and-link-pictures.md.
// A picture knows no stylesheet: its colors come from the palette of the default dark theme.
const ground = color("dark", "page-background");
export const ink = color("dark", "text-primary");
const quiet = color("dark", "text-secondary");
const blue = color("dark", "primary");

const asSource = (file: Buffer, type = "png") => `data:image/${type};base64,${file.toString("base64")}`;

/** The still of a clip. ImageResponse leaves a WebP out without a word, so it becomes a PNG first. */
export async function stillOf(clip: string, { width, height, blurred = false }: { width: number; height?: number; blurred?: boolean }) {
  const still = sharp(await readFile(join(process.cwd(), `public/clips/${clip}.webp`))).resize(width, height);
  return asSource(await (blurred ? still.blur(28).modulate({ brightness: 0.34 }) : still).png().toBuffer());
}

/** The first featured projects that have a clip, in the order of the page. */
export const featuredClips = (count: number) =>
  inOrder(projects)
    .flatMap((p) => (p.featured && "clip" in p.picture ? [p.picture.clip] : []))
    .slice(0, count);

/* eslint-disable @next/next/no-img-element -- drawn into a picture, not shown on a page */

/** A still in a frame. `width`: of the still, 16 by 9. */
export function Framed({ src, width, style }: { src: string; width: number; style: CSSProperties }) {
  return (
    <div style={{ position: "absolute", display: "flex", borderRadius: 18, overflow: "hidden", border: `2px solid ${ink}38`, boxShadow: `0 8px 32px ${ground}99`, ...style }}>
      <img alt="" src={src} width={width} height={Math.round((width * 9) / 16)} />
    </div>
  );
}

/** The mark and the address of the site. */
export function Signature({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ display: "flex", alignItems: "center", ...style }}>
      <img alt="" src={asSource(Buffer.from(markSvg({ css: `path{fill:${color("dark", "accent-text")}}`, tall: 0.96 })), "svg+xml")} width={62} height={62} style={{ marginLeft: -10 }} />
      <div style={{ display: "flex", fontSize: 32, color: ink, marginLeft: 10 }}>kyledilbeck.com</div>
    </div>
  );
}

/** The left side: a small line, a large one, a sentence, and the signature at the bottom. */
export function Words({ top, big, text, size, width }: { top: string; big: string; text: string; size: number; width: number }) {
  return (
    <div style={{ position: "absolute", left: 72, top: 78, bottom: 56, width, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", fontSize: 25, letterSpacing: 4, color: blue }}>{top.toUpperCase()}</div>
      <div style={{ display: "flex", fontSize: size, lineHeight: 1.02, letterSpacing: -2, color: ink, marginTop: 24 }}>{big}</div>
      <div style={{ display: "flex", width: 130, height: 5, background: blue, marginTop: 28 }} />
      <div style={{ display: "flex", fontSize: 35, lineHeight: 1.35, color: quiet, marginTop: 26 }}>{text}</div>
      <Signature style={{ marginTop: "auto" }} />
    </div>
  );
}

/* eslint-enable @next/next/no-img-element */

/** Draws it, 1200 x 630, as a JPEG. A route with an ending, so the server knows it is a picture. */
export async function sharePage(content: ReactNode) {
  const glow = `radial-gradient(circle at 80% 42%, ${color("light", "primary")}66, ${ground}00 60%)`;
  const picture = new ImageResponse(
    <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", overflow: "hidden", background: ground, backgroundImage: glow }}>{content}</div>,
    shareSize,
  );
  const jpeg = await sharp(await picture.arrayBuffer()).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
