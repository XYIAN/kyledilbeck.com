import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import { BookCall } from "@/components/BookCall";
import { ContactBand } from "@/components/ContactBand";
import { Experience } from "@/components/Experience";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { Proof } from "@/components/Proof";
import { Section } from "@/components/Section";
import { Testimonials } from "@/components/Testimonials";
import { Tools, type ToolGroup } from "@/components/Tools";
import { education, projects, roles, services, site, skills } from "@/content/site";
import { tools } from "@/content/tools";
import { pageMetadata } from "@/lib/metadata";
import { spans } from "@/lib/timeline";

export const metadata = pageMetadata({ path: "/", description: site.summary });

const role = (id: string) => roles.find((r) => r.id === id)!;
// "Now" is the day the site is built.
const line = spans(roles, new Date());

// Only what the popups show goes to the browser. Titles and dates come from the jobs themselves.
const toolGroups: ToolGroup[] = skills.map(({ group, items }) => ({
  group,
  items: items.map((name) => {
    const tool = tools[name];
    return {
      name,
      jobs: (tool?.jobs ?? []).map(role).map((r) => ({ id: r.id, title: r.title, company: r.company, dates: `${r.start} to ${r.end}`, span: line.spans[roles.indexOf(r)] })),
      sample: tool?.sample && readFileSync(join(process.cwd(), "content/samples", tool.sample), "utf8").trimEnd(),
      sampleNotRun: tool?.sampleNotRun,
      here: tool?.here,
      projects: projects.filter((p) => tool?.projects?.includes(p.name)).map(({ name, href, source, blurb }) => ({ name, href, source, blurb })),
      example: tool?.example && { text: tool.example.text, company: role(tool.example.job).company },
    };
  }),
}));

// A prototype (#64), only in builds made with PARALLAX=1, which is the rehearsal address. Kyle decides: keep or drop.
const parallax = process.env.PARALLAX === "1";

export default function Home() {
  return (
    <>
      <PersonJsonLd />
      <section className={parallax ? "hero hero-layout parallax" : "hero hero-layout"}>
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
        <p className="quiet needs-script">Pick a tool to see where I used it.</p>
        <Tools groups={toolGroups} firstYear={line.firstYear} />
      </Section>

      <Section id="proof" eyebrow="See for yourself" title="Check my work">
        <Proof />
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
