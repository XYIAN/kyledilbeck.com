import type { Metadata } from "next";
import { ContactBand } from "@/components/ContactBand";
import { Testimonials } from "@/components/Testimonials";
import { projects, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Portfolio",
  description: `Selected public work by ${site.name}.`,
  alternates: { canonical: "/portfolio/" },
};

export default function Portfolio() {
  return (
    <>
      <section className="py-20">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Portfolio</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Selected public work</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Most of my work lives inside company systems. These are the pieces anyone can open.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.href} className="rounded-xl border border-line bg-surface p-6">
              <p className="font-mono text-xs uppercase tracking-widest text-muted">{p.kind}</p>
              <h2 className="mt-2 text-xl font-semibold">
                <a href={p.href} rel="noopener">
                  {p.name}
                </a>
              </h2>
              <p className="mt-2 text-muted">{p.blurb}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="portfolio-testimonials" className="border-t border-line py-16">
        <h2 id="portfolio-testimonials" className="mb-8 text-2xl font-semibold tracking-tight sm:text-3xl">
          What clients and managers say
        </h2>
        <Testimonials />
      </section>
      <ContactBand />
    </>
  );
}
