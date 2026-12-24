import { BookCall } from "@/components/BookCall";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/contact/",
  title: "Contact",
  description: `Get in touch with ${site.name}.`,
});

export default function Contact() {
  return (
    <section className="page-intro stack-6 rise">
      <p className="eyebrow">Get in touch</p>
      <h1 className="page-title stroke">Contact</h1>
      <p className="lead measure-narrow">
        Whether you have a new project, contract work or an idea you are ready to build, I would like to hear about
        it. Tech talks and questions are welcome too.
      </p>
      <div className="card measure-narrow stack-4">
        <h2 className="strong">Book a call</h2>
        <p className="small quiet">
          Pick a time that suits you on my calendar at{" "}
          <a href={site.booking.url} rel="noopener">
            {site.booking.url.replace("https://", "")}
          </a>
          . No back-and-forth emails.
        </p>
        <p>
          <BookCall />
        </p>
      </div>
      <dl className="card-grid measure-narrow sm:grid-cols-2">
        <div className="card">
          <dt className="small quiet">Email</dt>
          <dd className="strong">
            <a className="link-tall" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </dd>
        </div>
        <div className="card">
          <dt className="small quiet">Location</dt>
          <dd className="strong">{site.location}</dd>
        </div>
        {site.links.map((l) => (
          <div key={l.href} className="card">
            <dt className="small quiet">{l.label}</dt>
            <dd className="strong">
              <a className="link-tall" href={l.href} rel="me noopener">
                {l.href.replace("https://", "").replace("www.", "")}
              </a>
            </dd>
          </div>
        ))}
      </dl>
      <p className="quiet measure-narrow">{site.availability}</p>
    </section>
  );
}
