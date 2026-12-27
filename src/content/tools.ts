// Where each tool was used, for the popups in "Tools I use". Design and rules: docs/tool-popups.md.
// Company, title and dates live in site.ts. An example is copied word for word from that job's text
// there; tests/tools.test.mjs fails if it is not. Nothing here may be a guess: every job says where we know it from.
import type { JobId, ProjectName, ToolName } from "./site";

// Strongest first. The meaning of each is in docs/tool-popups.md, "Content".
const resume = "resume";
const resume2025 = "Feb 2025 resume";
const wordpress = "WordPress site";
const code = "public code";
const kyle = "Kyle, 2026-12-27";
export const sources = [resume, resume2025, wordpress, code, kyle] as const;

/** The things to play with, each a component; the list is in Details.tsx. */
export type TryIt = "rest";

export type Tool = {
  /** Where the tool was used, and the source of that. The page shows them in the order of site.ts. */
  jobs: Partial<Record<JobId, (typeof sources)[number]>>;
  example?: { job: JobId; text: string };
  /** How this website uses the tool. Must be true of the code in this repository. */
  here?: string;
  /** Portfolio sites that use it, checked against their public code on 2026-12-23. */
  projects?: readonly ProjectName[];
  /** A file in content/samples: generic code written for the popup, never taken from a job. */
  sample?: string;
  /** Needs a cloud account, a cluster or Docker, so only its syntax was checked. The popup says so. */
  sampleNotRun?: true;
  /** Turns on the popup in plain words; docs/tool-popups.md, "The new popup". */
  plain?: { what: string; mine: string };
  tryIt?: TryIt;
  /** Takes the place of `sample`: each a plain sentence and the code behind its eye button. */
  examples?: readonly { say: string; sample: string; notRun?: true }[];
  /** One thing done at that job, in plain words that Kyle approved. `text` is what it is based on, word for word. */
  did?: Partial<Record<JobId, { say: string; text: string; from: typeof resume | typeof resume2025 }>>;
};

export const tools: Partial<Record<ToolName, Tool>> = {
  TypeScript: {
    jobs: { cpt: resume, xyian: resume, yamaha: resume, bluon: resume2025, ikaun: resume2025, "media-capital": kyle, freelance: kyle },
    example: { job: "yamaha", text: "Created a TypeScript component library and snippet libraries to speed up development." },
    here: "Every component and all the content behind these pages.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "typescript.ts",
  },
  Python: {
    jobs: { cpt: kyle, xyian: resume, bluon: resume2025, ikaun: resume2025, "media-capital": resume, dd: resume2025 },
    example: { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
    sample: "python.py",
  },
  "C#": {
    jobs: { cpt: resume, ikaun: kyle },
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "csharp.cs",
  },
  Java: {
    jobs: { yamaha: resume, bluon: resume2025, dd: resume2025 },
    example: { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
    sample: "java.java",
  },
  PHP: {
    jobs: { xyian: kyle, bluon: resume },
    example: { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
    sample: "php.php",
  },
  React: {
    jobs: { cpt: resume, xyian: resume, yamaha: resume, bluon: resume, ikaun: resume, "media-capital": resume, freelance: resume, dd: resume },
    example: { job: "yamaha", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team." },
    here: "Every part of these pages, this popup included.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "react.tsx",
  },
  "Next.js": {
    jobs: { cpt: resume, xyian: resume, bluon: resume2025 },
    example: { job: "cpt", text: "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens, with device pairing and CI guards that block personal data from shipping." },
    here: "Builds every page ahead of time, so there is no server to wait for.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "nextjs.tsx",
  },
  "React Native": {
    jobs: { bluon: resume, ikaun: resume },
    example: { job: "ikaun", text: "Delivered more than 30 features across React, React Native and .NET for a data-processing start-up." },
    sample: "react-native.tsx",
  },
  ".NET": {
    jobs: { cpt: resume, ikaun: resume },
    example: { job: "ikaun", text: "Shipped a .NET web application with a React front end and migrated older applications from .NET Framework 3.5 and 4.8 to .NET 6." },
    sample: "dotnet.cs",
  },
  "Node.js": {
    jobs: { cpt: kyle, xyian: kyle, yamaha: kyle, bluon: resume, ikaun: resume2025, "media-capital": resume2025, freelance: kyle, dd: resume },
    example: { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
    sample: "nodejs.mjs",
  },
  Django: {
    jobs: { xyian: resume },
    example: { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
    sample: "django.py",
  },
  FastAPI: {
    jobs: { xyian: resume, "media-capital": resume2025 },
    example: { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
    sample: "fastapi.py",
  },
  Flask: {
    jobs: { "media-capital": resume },
    example: { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
    sample: "flask.py",
  },
  PostgreSQL: {
    jobs: { cpt: resume, xyian: kyle, bluon: resume2025 },
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "postgresql.sql",
  },
  "REST APIs": {
    jobs: { cpt: kyle, xyian: kyle, yamaha: resume, bluon: kyle, ikaun: kyle, "media-capital": resume2025, freelance: kyle, dd: resume2025 },
    plain: {
      what: "A REST API is how two programs talk over the internet. One asks a clear question, such as \"Show me book 42\", and the other sends back the answer. Most apps on your phone do this all day.",
      mine: "I build both sides: the part that answers, and the screens that ask.",
    },
    tryIt: "rest",
    examples: [
      { say: "Ask the server for one book.", sample: "rest-ask.mjs" },
      { say: "Answer that question, on the server.", sample: "rest-answer.mjs" },
      { say: "Tell people what happened when it goes wrong.", sample: "rest-fail.mjs" },
      { say: "The message itself, as it travels between two computers.", sample: "rest-raw.http" },
    ],
    did: {
      cpt: { say: "The company's internal operations platform: the screens, and the service behind them that sends the data.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API", from: resume },
      xyian: { say: "12 web applications, with their own back ends that answer the screens.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends", from: resume },
      yamaha: { say: "More than 120 screens for dealers worldwide, and the Java services that feed them.", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them.", from: resume },
      bluon: { say: "Connected outside software to new and existing projects.", text: "Integrating external software libraries and APIs into new and existing projects", from: resume2025 },
      ikaun: { say: "A web application whose React screens talk to a .NET back end.", text: "Shipped a .NET web application with a React front end", from: resume },
      "media-capital": { say: "The service that fed live numbers to a monitoring dashboard.", text: "Designed a scalable REST API using Flask and FastAPI, enabling seamless data retrieval for real-time monitoring dashboards.", from: resume2025 },
      freelance: { say: "Booking systems and web apps, connected to outside services.", text: "Built booking systems, traffic analytics, React web apps, API integrations and back-end reworks.", from: resume },
      dd: { say: "A custom in-house service for the company's own apps.", text: "Created custom REST API (in-house & postman)", from: resume2025 },
    },
  },
  GitHub: {
    jobs: { cpt: kyle, xyian: kyle, yamaha: kyle, bluon: kyle, ikaun: kyle, "media-capital": kyle, freelance: kyle, dd: kyle },
    example: { job: "yamaha", text: "Migrated 8 large codebases from CVS to GitHub and designed the team's Git workflow." },
    here: "All of its code is public there.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "github.sh",
    sampleNotRun: true,
  },
  Azure: {
    jobs: { cpt: resume, ikaun: resume2025 },
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "azure.sh",
    sampleNotRun: true,
  },
  Terraform: {
    jobs: { cpt: resume },
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "terraform.tf",
    sampleNotRun: true,
  },
  "GitHub Actions": {
    jobs: { cpt: kyle, xyian: resume, "media-capital": resume2025 },
    example: { job: "xyian", text: "Delivered and maintained private SaaS products for payments, analytics, real-time dashboards and productivity, with GitHub Actions pipelines for automated testing and deployment." },
    here: "Builds and tests every change before it is merged.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "github-actions.yaml",
    sampleNotRun: true,
  },
  Netlify: { jobs: { xyian: code }, projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"], sample: "netlify.toml" },
  BigQuery: { jobs: { bluon: resume }, sample: "bigquery.sql", sampleNotRun: true },
  GA4: {
    jobs: { xyian: kyle, bluon: resume, ikaun: kyle },
    example: { job: "bluon", text: "Designed user analytics with GA4 in React and React Native." },
    sample: "ga4.js",
  },
  "Web performance": {
    jobs: { xyian: resume2025, bluon: resume },
    example: { job: "bluon", text: "Redesigned pages for color-blind-safe contrast and faster loading." },
    sample: "web-performance.html",
  },
  "AI-agent workflows": {
    jobs: { cpt: resume, xyian: kyle },
    example: { job: "cpt", text: "Designed and run the team's AI-agent engineering workflow: parallel coding agents working under written standards, required CI checks, code review and staged promotion from development to production." },
  },
  "Code review": {
    jobs: { cpt: resume, xyian: resume, yamaha: kyle, bluon: kyle, ikaun: resume2025 },
    example: { job: "xyian", text: "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review." },
  },
  "Technical writing": {
    jobs: { cpt: resume, xyian: resume, yamaha: resume, dd: resume2025 },
    example: { job: "yamaha", text: "Published a set of VS Code extensions to the Marketplace, and wrote the wiki for components, practices and workflow." },
  },
  "Team leadership": {
    jobs: { cpt: kyle, xyian: resume, yamaha: resume, bluon: resume },
    example: { job: "xyian", text: "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review." },
  },
  Mentoring: {
    jobs: { cpt: kyle, xyian: kyle, yamaha: resume, bluon: kyle },
    example: { job: "yamaha", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team." },
  },
  Jira: {
    jobs: { cpt: resume, xyian: resume2025, bluon: resume2025 },
    example: { job: "cpt", text: "Wrote the team's engineering standards and architecture documentation and automated Jira reporting into Slack." },
  },

  // The old text behind these lists names only, so there is no example sentence.
  JavaScript: { jobs: { cpt: kyle, xyian: resume2025, yamaha: kyle, bluon: resume2025, ikaun: resume2025, "media-capital": resume2025, freelance: kyle, dd: resume2025 }, sample: "javascript.js" },
  SQL: { jobs: { yamaha: kyle, bluon: resume2025, dd: resume2025 }, sample: "sql.sql" },
  HTML: { jobs: { cpt: kyle, xyian: kyle, yamaha: kyle, bluon: kyle, ikaun: kyle, "media-capital": resume2025, freelance: kyle, dd: resume2025 }, here: "This popup is a plain HTML dialog, no library.", sample: "html.html" },
  "CSS / SCSS": { jobs: { cpt: kyle, xyian: resume2025, yamaha: kyle, bluon: kyle, ikaun: resume2025, "media-capital": kyle, freelance: kyle, dd: resume2025 }, here: "One set of sizes, one file per colour theme, and all of the motion.", sample: "scss.scss" },
  "Redux Toolkit": { jobs: { bluon: resume2025 }, sample: "redux-toolkit.ts" },
  PrimeReact: { jobs: { cpt: kyle, xyian: code, yamaha: wordpress }, projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"], sample: "primereact.tsx" },
  MUI: { jobs: { yamaha: wordpress, bluon: kyle }, sample: "mui.tsx" },
  "Tailwind CSS": { jobs: { cpt: kyle, xyian: resume2025 }, here: "Places things on the page, such as these columns.", projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"], sample: "tailwind.html" },
  MongoDB: { jobs: { bluon: resume2025 }, sample: "mongodb.js" },
  GCP: { jobs: { bluon: resume2025 }, sample: "gcp.sh", sampleNotRun: true },
  Docker: { jobs: { bluon: resume2025, "media-capital": resume2025 }, sample: "docker.dockerfile", sampleNotRun: true },
  Kubernetes: { jobs: { bluon: resume2025 }, sample: "kubernetes.yaml", sampleNotRun: true },
  Linux: { jobs: { "media-capital": resume2025, dd: resume2025 }, sample: "linux.sh" },
  "Google Search Console": { jobs: { xyian: kyle, bluon: resume2025 }, sample: "search-console.xml" },
  Agile: { jobs: { yamaha: kyle, bluon: kyle, ikaun: kyle, "media-capital": resume2025, dd: resume2025 } },

  // Their public example projects are in site.ts.
  Express: { jobs: { xyian: kyle, bluon: resume2025 }, sample: "express.mjs" },
  AWS: { jobs: { xyian: kyle }, sample: "aws.mjs" },
};
