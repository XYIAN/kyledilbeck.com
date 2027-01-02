import { site } from "@/content/site";
import { featuredClips, Framed, sharePage, stillOf, Words } from "@/lib/share";

// The link picture of the home page, and of every page without its own. Design: docs/icon-and-link-pictures.md.
export const dynamic = "force-static";

export async function GET() {
  const stills = await Promise.all(featuredClips(3).map((clip) => stillOf(clip, { width: 960 })));
  return sharePage(
    <>
      {stills.map((src, i) => (
        <Framed key={i} src={src} width={500} style={{ left: 760 + 40 * i, top: -40 + 245 * i, transform: "rotate(-6deg)" }} />
      ))}
      <Words top={site.title} big={site.name} text={site.tagline} size={92} width={640} />
    </>,
  );
}
