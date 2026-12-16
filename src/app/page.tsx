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
      <section className="grid items-center gap-10 py-16 sm:py-24 md:grid-cols-[1fr_18rem]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {site.title} · {site.location}
          </p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight sm:text-7xl">{site.name}</h1>
          <p className="mt-6 max-w-3xl text-2xl leading-snug text-muted sm:text-3xl">{site.tagline}</p>
          <p className="mt-6 max-w-2xl text-lg">{site.summary}</p>
          <p className="mt-8 flex flex-wrap gap-3">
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
        <Image
          src={site.photo.src}
          alt={site.photo.alt}
          width={site.photo.width}
          height={site.photo.height}
          sizes="(min-width: 768px) 18rem, 14rem"
          priority
          className="mx-auto w-56 rounded-2xl border border-line md:w-full"
        />
      </section>

      <Section id="services" eyebrow="What I do" title="Software that ships and keeps shipping">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.name} className="rounded-xl border border-line bg-surface p-5">
              <h3 className="font-semibold">{s.name}</h3>
              <p className="mt-1 text-sm text-muted">{s.blurb}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="about" eyebrow="About me" title="From hobby projects to enterprise migrations">
        <div className="max-w-3xl space-y-4">
          {site.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      <Section id="experience" eyebrow="Experience" title="Where I have worked">
        <Experience />
      </Section>

      <Section id="skills" eyebrow="My skills" title="Tools I use">
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="font-semibold">{s.group}</dt>
              <dd className="mt-3">
                <ul className="flex flex-wrap gap-2">
                  {s.items.map((i) => (
                    <li key={i} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">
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
        <p className="mt-1 text-muted">{education.note}</p>
      </Section>

      <Section id="testimonials" eyebrow="Testimonials" title="What clients and managers say">
        <Testimonials />
      </Section>

      <ContactBand />
    </>
  );
}
