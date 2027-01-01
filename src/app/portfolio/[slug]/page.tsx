import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clip } from "@/components/Clip";
import { ContactBand } from "@/components/ContactBand";
import { LiveProject } from "@/components/LiveProject";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

// Only the pages in the data exist. Design: docs/project-pages.md.
export const dynamicParams = false;
export const generateStaticParams = () => projects.flatMap((p) => (p.page ? { slug: p.page.slug } : []));

async function projectOf({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.page?.slug === slug);
  if (!project?.page || !("clip" in project.picture)) notFound();
  return { ...project, page: project.page, clip: project.picture.clip };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, blurb, page } = await projectOf(props);
  const path = `/portfolio/${page.slug}/`;
  const picture = { url: `${path}share.jpg`, type: "image/jpeg", alt: `The first picture of the clip of ${name}, with its name and kyledilbeck.com` };
  return pageMetadata({ path, title: name, description: blurb, picture });
}

export default async function ProjectPage(props: Props) {
  const { name, kind, blurb, href, page, clip } = await projectOf(props);
  const film = (
    <div className="project-clip">
      <Clip file={clip} name={name} first wide />
    </div>
  );
  return (
    <>
      <section className="page-intro stack-6 rise">
        <p className="eyebrow">{kind}</p>
        <h1 className="page-title stroke">{name}</h1>
        <p className="lead quiet measure-narrow">{blurb}</p>
        {page.live ? (
          <LiveProject name={name} live={page.live}>
            {film}
          </LiveProject>
        ) : (
          film
        )}
        {href || page.live ? null : <p className="quiet">This is a private build, not public yet. I can show it on request.</p>}
      </section>
      <section aria-labelledby="project-about" className="section stack-6">
        <h2 id="project-about" className="heading">
          What it is
        </h2>
        {page.about.map((text) => (
          <p key={text} className="quiet measure">
            {text}
          </p>
        ))}
      </section>
      <section aria-labelledby="project-shows" className="section stack-8">
        <h2 id="project-shows" className="heading">
          What it shows
        </h2>
        <ul className="card-grid sm:grid-cols-2 lg:grid-cols-3">
          {page.shows.map((s) => (
            <li key={s.name} className="card reveal stack-2">
              <h3 className="title">{s.name}</h3>
              <p className="small quiet">{s.text}</p>
            </li>
          ))}
        </ul>
        <p className="link-row">
          <Link href="/portfolio/">All projects</Link>
        </p>
      </section>
      <ContactBand />
    </>
  );
}
