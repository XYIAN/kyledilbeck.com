import Image from "next/image";
import Link from "next/link";
import { BookCall } from "@/components/BookCall";
import { ContactBand } from "@/components/ContactBand";
import { Experience } from "@/components/Experience";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { Section } from "@/components/Section";
import { Testimonials } from "@/components/Testimonials";
import { education, services, site, skills } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ path: "/", description: site.summary });

export default function Home() {
  return (
    <>
      <PersonJsonLd />
      <section className="hero hero-layout">
        <div className="stack-6 rise">
          <p className="eyebrow">
            {site.title} · {site.location}
          </p>
          <h1 className="display stroke">{site.name}</h1>
          <p className="tagline measure">{site.tagline}</p>
          <p className="lead measure-narrow">{site.summary}</p>
          <p className="row">
            <BookCall />
            <Link className="btn" href="/contact/">
              Get in touch
            </Link>
            <Link className="btn" href="/#experience">
              See my experience
            </Link>
            {site.resumeReady ? (
              <a className="btn" href={site.resumeUrl}>
                Resume (PDF)
              </a>
            ) : null}
          </p>
        </div>
        <div className="portrait-frame">
          <Image
            src={site.photo.src}
            alt={site.photo.alt}
            width={site.photo.width}
            height={site.photo.height}
            sizes="18rem"
            priority
            className="portrait"
          />
        </div>
      </section>

      <Section id="services" eyebrow="What I do" title="Software that ships and keeps shipping">
        <ul className="card-grid sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.name} className="card card-lift reveal stack-2">
              <h3 className="strong">{s.name}</h3>
              <p className="small quiet">{s.blurb}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="about" eyebrow="About me" title="From hobby projects to enterprise migrations">
        <div className="measure stack-4">
          {site.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      <Section id="experience" eyebrow="Experience" title="Where I have worked">
        <Experience />
      </Section>

      <Section id="skills" eyebrow="My skills" title="Tools I use">
        <dl className="skill-grid sm:grid-cols-2">
          {skills.map((s) => (
            <div key={s.group} className="stack-2">
              <dt className="strong">{s.group}</dt>
              <dd>
                <ul className="row row-tight">
                  {s.items.map((i) => (
                    <li key={i} className="chip">
                      {i}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="education" eyebrow="Education" title={education.degree}>
        <p>
          {education.school} · {education.years}
        </p>
        <p className="quiet">{education.note}</p>
      </Section>

      <Section id="testimonials" eyebrow="Testimonials" title="What clients and managers say">
        <Testimonials />
      </Section>

      <ContactBand />
    </>
  );
}
