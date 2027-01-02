import { site } from "@/content/site";
import { featuredClips, Framed, sharePage, stillOf, Words } from "@/lib/share";

// The link picture of the portfolio. Design: docs/icon-and-link-pictures.md.
export const dynamic = "force-static";

export async function GET() {
  const stills = await Promise.all(featuredClips(4).map((clip) => stillOf(clip, { width: 800 })));
  return sharePage(
    <>
      {stills.map((src, i) => (
        <Framed key={i} src={src} width={400} style={{ left: 530 + 420 * (i % 2), top: 74 + 250 * Math.floor(i / 2) }} />
      ))}
      <Words top="Portfolio" big="Featured Work" text={`Games, tools and sites by ${site.name}.`} size={82} width={420} />
    </>,
  );
}
