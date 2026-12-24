import Image from "next/image";
import { ContactBand } from "@/components/ContactBand";
import { Testimonials } from "@/components/Testimonials";
import { WorkArt } from "@/components/WorkArt";
import { projects, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/portfolio/",
  title: "Portfolio",
  description: `Selected public work by ${site.name}.`,
});

export default function Portfolio() {
  return (
    <>
      <section className="page-intro stack-6 rise">
        <p className="eyebrow">Portfolio</p>
        <h1 className="page-title stroke">Selected public work</h1>
        <p className="lead quiet measure-narrow">
          Most of my work lives inside company systems. These are the pieces anyone can open.
        </p>
        <ul className="card-grid sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.href} className="card card-lift work-card">
              <div className="work-picture">
                {"image" in p.picture ? (
                  <Image src={p.picture.image} alt={`Home page of ${p.href.replace("https://", "")}`} width={960} height={600} sizes="(min-width: 40rem) 30rem, 100vw" />
                ) : (
                  <WorkArt art={p.picture.art} />
                )}
              </div>
              <div className="work-text stack-2">
                <p className="eyebrow eyebrow-quiet">{p.kind}</p>
                <h2 className="title">
                  <a href={p.href} rel="noopener" className="card-link">
                    {p.name}
                  </a>
                </h2>
                <p className="quiet">{p.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="portfolio-testimonials" className="section stack-8">
        <h2 id="portfolio-testimonials" className="heading">
          What clients and managers say
        </h2>
        <Testimonials />
      </section>
      <ContactBand />
    </>
  );
}
