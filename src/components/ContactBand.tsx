import { BookCall } from "@/components/BookCall";
import { site } from "@/content/site";

export function ContactBand() {
  return (
    <section aria-labelledby="contact-band-title" className="panel contact-band stack-4">
      <h2 id="contact-band-title" className="heading">
        Have a project or an idea?
      </h2>
      <p className="quiet measure-narrow">{site.availability}</p>
      <p className="row">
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
