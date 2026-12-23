import { ContactBand } from "@/components/ContactBand";
import { Testimonials } from "@/components/Testimonials";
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
      <section className="page-intro stack-6">
        <p className="eyebrow">Portfolio</p>
        <h1 className="page-title">Selected public work</h1>
        <p className="lead quiet measure-narrow">
          Most of my work lives inside company systems. These are the pieces anyone can open.
        </p>
        <ul className="card-grid sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.href} className="card stack-2">
              <p className="eyebrow eyebrow-quiet">{p.kind}</p>
              <h2 className="title">
                <a href={p.href} rel="noopener">
                  {p.name}
                </a>
              </h2>
              <p className="quiet">{p.blurb}</p>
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
