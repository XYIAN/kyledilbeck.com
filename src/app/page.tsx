import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import { BookCall } from "@/components/BookCall";
import { ContactBand } from "@/components/ContactBand";
import { type CareerJob, Details, type ServiceEntry, type ToolGroup } from "@/components/Details";
import { Experience } from "@/components/Experience";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { Proof } from "@/components/Proof";
import { ServiceIcon } from "@/components/ServiceIcon";
import { Section } from "@/components/Section";
import { Testimonials } from "@/components/Testimonials";
import { Tools } from "@/components/Tools";
import { education, examples, projects, roles, services, site, skills } from "@/content/site";
import { serviceDetails } from "@/content/service-details";
import { tools } from "@/content/tools";
import { pageMetadata } from "@/lib/metadata";
import { spans } from "@/lib/timeline";
import { jobTools } from "@/lib/walk";

export const metadata = pageMetadata({ path: "/", description: site.summary });

const role = (id: string) => roles.find((r) => r.id === id)!;
// "Now" is the day the site is built.
const line = spans(roles, new Date());

// Only what the popups show goes to the browser. Titles and dates come from the jobs themselves.
const sample = (file: string) => readFileSync(join(process.cwd(), "content/samples", file), "utf8").trimEnd();
const toolGroups: ToolGroup[] = skills.map(({ group, items }) => ({
  group,
  items: items.map((name) => {
    const tool = tools[name];
    return {
      name,
      jobs: roles.flatMap((r, i) => (tool?.jobs[r.id] ? [{ id: r.id, title: r.title, company: r.company, dates: `${r.start} to ${r.end}`, span: line.spans[i], did: tool.did?.[r.id]?.text }] : [])),
      sample: tool?.sample && sample(tool.sample),
      sampleNotRun: tool?.sampleNotRun,
      plain: tool?.plain,
      tryIt: tool?.tryIt,
      examples: tool?.examples?.map((e) => ({ say: e.say, code: sample(e.sample), notRun: e.notRun })),
      here: tool?.here,
      projects: projects.filter((p) => tool?.projects?.includes(p.name)).map(({ name, href, source, blurb }) => ({ name, href, source, blurb })),
      repo: examples.find((e) => e.tool === name),
      example: tool?.example && { text: tool.example.text, company: role(tool.example.job).company },
    };
  }),
}));

// The career line as the popup walks it: the same labels as under each job.
const career: CareerJob[] = roles.map((r, i) => ({ id: r.id, company: r.company, span: line.spans[i], tools: jobTools(skills, tools, r.id) }));

const serviceEntries: ServiceEntry[] = services.map(({ id, name, blurb }) => {
  const { examples: work, projects: shown = [], repo, say } = serviceDetails[id];
  return {
    id,
    name,
    blurb,
    say,
    examples: work.map(({ job, text }) => ({ text, job, title: role(job).title, company: role(job).company })),
    projects: projects.filter((p) => shown.includes(p.name)).map(({ name, href, source, blurb }) => ({ name, href, source, blurb })),
    repo: examples.find((e) => e.tool === repo),
  };
});

export default function Home() {
  return (
    <>
      <PersonJsonLd />
      <section className="hero hero-layout parallax">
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
              <ServiceIcon id={s.id} />
              <h3 className="strong">
                <button type="button" className="card-link" aria-haspopup="dialog" data-detail={`service:${s.id}`}>
                  {s.name}
                </button>
              </h3>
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
        <Tools groups={toolGroups} />
        <Details groups={toolGroups} services={serviceEntries} career={career} firstYear={line.firstYear} />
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
