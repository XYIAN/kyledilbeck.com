import Link from "next/link";
import { Experience } from "@/components/Experience";
import { Section } from "@/components/Section";
import { education, site, skills } from "@/content/site";

export default function Home() {
  return (
    <>
      <section className="py-14">
        <h1 className="text-4xl font-semibold tracking-tight">{site.name}</h1>
        <p className="mt-2 text-xl text-muted">{site.title}</p>
        <p className="mt-6 max-w-2xl text-lg">{site.summary}</p>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/contact/">Get in touch</Link>
          {site.resumeReady ? <a href={site.resumeUrl}>Resume (PDF)</a> : null}
          {site.links.map((l) => (
            <a key={l.href} href={l.href} rel="me noopener">
              {l.label}
            </a>
          ))}
        </p>
      </section>

      <Section id="about" title="About me">
        <p className="max-w-2xl">{site.summary}</p>
      </Section>

      <Section id="experience" title="Experience">
        <Experience />
      </Section>

      <Section id="skills" title="My skills">
        <dl className="grid gap-6 sm:grid-cols-2">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="font-semibold">{s.group}</dt>
              <dd className="text-muted">{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="education" title="Education">
        <p>
          {education.degree}, {education.school}, {education.year}
        </p>
      </Section>
    </>
  );
}
