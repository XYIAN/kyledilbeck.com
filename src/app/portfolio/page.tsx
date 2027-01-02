import Image from "next/image";
import Link from "next/link";
import { CardTurn } from "@/components/CardTurn";
import { Clip } from "@/components/Clip";
import { ContactBand } from "@/components/ContactBand";
import { ProjectDialog } from "@/components/ProjectDialog";
import { Testimonials } from "@/components/Testimonials";
import { WorkArt } from "@/components/WorkArt";
import { WorkHint } from "@/components/WorkHint";
import { WorkList } from "@/components/WorkList";
import { inOrder, type Project, projects, viewsOf } from "@/content/projects";
import { site } from "@/content/site";
import { pageMetadata, sharePicture } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/portfolio/",
  title: "Portfolio",
  description: `Featured work by ${site.name}.`,
  picture: sharePicture("/portfolio/", `Featured Work by ${site.name}, beside pictures of four projects`),
});

const list = inOrder(projects);

function WorkCard({ project: p, first }: { project: Project; first: boolean }) {
  return (
    <div className="work-turn">
      <div className="card card-lift work-front">
        <div className="work-picture">
          {"clip" in p.picture ? (
            <Clip file={p.picture.clip} name={p.name} first={first} />
          ) : "image" in p.picture ? (
            <Image src={p.picture.image} alt={`Home page of ${p.name}`} width={960} height={600} sizes="(min-width: 40rem) 30rem, 100vw" />
          ) : (
            <WorkArt art={p.picture.art} />
          )}
        </div>
        <div className="work-text stack-2">
          <p className="eyebrow eyebrow-quiet">{p.kind}</p>
          <h2 className="title work-title" tabIndex={-1}>
            {p.href ? (
              <a href={p.href} rel="noopener" className="card-link" aria-haspopup="dialog">
                {p.name}
              </a>
            ) : p.page ? (
              <Link href={`/portfolio/${p.page.slug}/`} className="card-link" aria-haspopup="dialog">
                {p.name}
              </Link>
            ) : (
              p.name
            )}
          </h2>
          <p className="quiet">{p.blurb}</p>
          {p.href ? null : <p className="small quiet">{p.page?.live ? "Live, try it on its page" : "Private build, shown on request"}</p>}
          <WorkHint />
        </div>
      </div>
      {/* All of it is in the dialog too. */}
      <div className="card work-back stack-4" aria-hidden="true">
        <p className="title">{p.name}</p>
        <p>{p.back}</p>
        <p className="small strong work-open">Click for details</p>
      </div>
    </div>
  );
}

export default function Portfolio() {
  return (
    <>
      <section className="page-intro stack-6 rise">
        <p className="eyebrow">Portfolio</p>
        <h1 className="page-title stroke">Featured Work</h1>
        <p className="lead quiet measure-narrow">
          Most of my work lives inside company systems. These are the pieces I can show.
        </p>
        <WorkList views={viewsOf(list)} step={8} cards={list.map((p, i) => ({ name: p.name, className: "work-card", content: <WorkCard project={p} first={i === 0} /> }))} />
      </section>
      <section aria-labelledby="portfolio-testimonials" className="section stack-8">
        <h2 id="portfolio-testimonials" className="heading">
          What clients and managers say
        </h2>
        <Testimonials />
      </section>
      <ContactBand />
      <CardTurn />
      <ProjectDialog projects={list} />
    </>
  );
}
