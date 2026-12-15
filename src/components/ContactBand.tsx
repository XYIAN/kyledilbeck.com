import { BookCall } from "@/components/BookCall";
import { site } from "@/content/site";

export function ContactBand() {
  return (
    <section aria-labelledby="contact-band-title" className="my-16 rounded-2xl bg-accent-soft px-6 py-10 sm:px-10">
      <h2 id="contact-band-title" className="text-2xl font-semibold tracking-tight">
        Have a project, a role or an idea?
      </h2>
      <p className="mt-2 max-w-2xl text-muted">{site.availability}</p>
      <p className="mt-6 flex flex-wrap gap-3">
        <BookCall />
        <a className="btn" href={`mailto:${site.email}`}>
          Email me
        </a>
        {site.links.map((l) => (
          <a key={l.href} className="btn" href={l.href} rel="me noopener">
            {l.label}
          </a>
        ))}
      </p>
    </section>
  );
}
