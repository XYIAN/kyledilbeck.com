import { projects } from "@/content/projects";
import { Framed, ink, sharePage, Signature, stillOf } from "@/lib/share";

// The link picture of a project: the whole still of its clip, and its name. Design: docs/icon-and-link-pictures.md.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => projects.flatMap((p) => (p.page ? { slug: p.page.slug } : []));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.page?.slug === slug);
  if (!project || !("clip" in project.picture)) throw new Error(`${slug}: a project page needs a clip`);
  const { clip } = project.picture;
  return sharePage(
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not shown on a page */}
      <img alt="" src={await stillOf(clip, { width: 1200, height: 630, blurred: true })} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
      <Framed src={await stillOf(clip, { width: 1200 })} width={784} style={{ left: 206, top: 32 }} />
      <div style={{ position: "absolute", left: 64, bottom: 34, width: 1072, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", fontSize: 80, lineHeight: 1, letterSpacing: -2, color: ink }}>{project.name}</div>
        <Signature />
      </div>
    </>,
  );
}
