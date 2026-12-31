import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { shareSize } from "@/lib/metadata";

// The picture LinkedIn or a chat shows for a link to a project: the still of its clip with the name on it.
// Made at build time, as a file with an ending, so the server knows it is a picture. Design: docs/project-pages.md.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => projects.flatMap((p) => (p.page ? { slug: p.page.slug } : []));

const file = (path: string) => readFile(join(process.cwd(), path));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.page?.slug === slug);
  if (!project || !("clip" in project.picture)) throw new Error(`${slug}: a project page needs a clip`);

  // A picture knows no stylesheet, so the colors of the default dark theme are read from its palette.
  const palette = (await file("src/styles/themes/palettes/_blue-dark.scss")).toString();
  const color = (name: string) => {
    const found = palette.match(new RegExp(`\\b${name}: (#\\w{6}),`))?.[1];
    if (!found) throw new Error(`${name} is not in the palette`);
    return found;
  };
  const back = color("page-background");
  // ImageResponse leaves a WebP out without a word, so the still becomes a PNG first.
  const still = await sharp(await file(`public/clips/${project.picture.clip}.webp`)).png().toBuffer();

  const picture = new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: back }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not shown on a page */}
      <img alt="" src={`data:image/png;base64,${still.toString("base64")}`} width={1200} height={675} style={{ position: "absolute", top: 0, left: 0 }} />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          width: "100%",
          padding: "100px 64px 40px",
          backgroundImage: `linear-gradient(to bottom, ${back}00, ${back}f0 55%, ${back})`,
        }}
      >
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1, color: color("text-primary") }}>{project.name}</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", fontSize: 30, lineHeight: 1.3 }}>
          <div style={{ display: "flex", color: color("text-primary") }}>{site.name}</div>
          <div style={{ display: "flex", color: color("accent-text") }}>kyledilbeck.com</div>
        </div>
      </div>
    </div>,
    shareSize,
  );
  const jpeg = await sharp(await picture.arrayBuffer()).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
