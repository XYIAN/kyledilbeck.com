import { ContactBand } from "@/components/ContactBand";
import { examples, site } from "@/content/site";
import facts from "@/content/site-facts.json";
import { day } from "@/lib/day";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/built/",
  title: "How this site is built",
  description: "The parts of this site, how they fit together, and how it scores, measured by a script.",
});

const { tests, ci, lighthouse, weight, packages } = facts;
const names = new Intl.ListFormat("en-US").format(packages);

const figures = [
  { value: `${tests.unit + tests.browser}`, label: "tests, all passing", detail: `${tests.unit} on code and content, ${tests.browser} in a real browser, phone and desktop.` },
  { value: `${lighthouse.performance}`, label: "Lighthouse performance", detail: `Out of 100, on a simulated phone. Accessibility ${lighthouse.accessibility}, best practices ${lighthouse.bestPractices}.` },
  { value: `${lighthouse.seconds} s`, label: "to show the main content", detail: "On the same simulated phone with a slow connection." },
  { value: `${weight.js} KB`, label: "of JavaScript", detail: `Compressed, on the home page. HTML is ${weight.html} KB, styles ${weight.css} KB.` },
  { value: `${packages.length}`, label: "packages in the browser code", detail: `${names}. Menus, popups, themes and effects are written for this site.` },
  { value: ci.passed ? "Passed" : "Failed", label: "last automatic check", detail: `Of the main branch, on ${day(ci.on)}.` },
];

const parts = [
  { name: "Content", text: "Jobs, tools and projects are typed data in one place. The timeline, the tool popups and the terminal all read from it." },
  { name: "Look", text: "One layer sets sizes and spacing, another sets colors. A new theme is one small file." },
  { name: "Build", text: "Next.js turns both into plain HTML files. No server code runs when someone visits." },
  { name: "Checks", text: "Every change goes through the tests, with accessibility rules on every page in every theme." },
  { name: "Release", text: "A new version is uploaded beside the old one, then switched in one step. Going back is the same step." },
  { name: "Your browser", text: "The page is readable before any script runs. Movement is extra, and respects your system setting." },
];

export default function Built() {
  return (
    <>
      <section className="page-intro stack-6 rise">
        <p className="eyebrow">Under the hood</p>
        <h1 className="page-title stroke">How this site is built</h1>
        <p className="lead quiet measure-narrow">I built it the way I build for work: small parts, tested, and measured.</p>
        <p className="link-row">
          <a href={site.codeUrl} rel="noopener">
            See the code on GitHub
          </a>
        </p>
      </section>

      <section aria-labelledby="built-figures" className="section stack-8">
        <h2 id="built-figures" className="heading">
          Measured, not claimed
        </h2>
        <ul className="card-grid sm:grid-cols-2 lg:grid-cols-3">
          {figures.map((f) => (
            <li key={f.label} className="card reveal stack-2">
              <p>
                <span className="job-number">{f.value}</span> <span className="strong">{f.label}</span>
              </p>
              <p className="small quiet">{f.detail}</p>
            </li>
          ))}
        </ul>
        <p className="small quiet">
          A script wrote these figures on {day(facts.takenOn)}, for version <code>{facts.commit.slice(0, 7)}</code>. Lighthouse is the middle one of three runs.
        </p>
      </section>

      <section aria-labelledby="built-parts" className="section stack-8">
        <h2 id="built-parts" className="heading">
          From a text file to your screen
        </h2>
        <ol className="flow">
          {parts.map((p) => (
            <li key={p.name} className="card reveal stack-2">
              <h3 className="title">{p.name}</h3>
              <p className="small quiet">{p.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="built-examples" className="section stack-4">
        <h2 id="built-examples" className="heading">
          Example code
        </h2>
        <p className="quiet measure-narrow">Small public projects, made to be read.</p>
        <ul className="card-grid md:grid-cols-3">
          {examples.map((e) => (
            <li key={e.name} className="card card-lift reveal stack-2">
              <p className="eyebrow eyebrow-quiet">{e.tool}</p>
              <h3 className="strong">
                <a href={e.href} rel="noopener" className="card-link">
                  {e.name}
                </a>
              </h3>
              <p className="small quiet">{e.blurb}</p>
            </li>
          ))}
        </ul>
      </section>
      <ContactBand />
    </>
  );
}
