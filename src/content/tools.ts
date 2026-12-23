// Where each tool was used, for the popups in "Tools I use". Design and rules: docs/tool-popups.md.
// Company, title and dates live in site.ts. An example is copied word for word from that job's text
// there; tests/tools.test.mjs fails if it is not. Nothing here may be a guess.
import type { JobId, ProjectName, ToolName } from "./site";

export type Tool = {
  /** Newest first, as in site.ts. */
  jobs: readonly JobId[];
  example?: { job: JobId; text: string };
  /** How this website uses the tool. Must be true of the code in this repository. */
  here?: string;
  /** Portfolio sites that use it, checked against their public code on 2026-12-23. */
  projects?: readonly ProjectName[];
};

export const tools: Partial<Record<ToolName, Tool>> = {
  // From the released resume (XYIAN/Resume v2026.12) and site.ts.
  TypeScript: {
    jobs: ["cpt", "xyian", "yamaha"],
    example: { job: "yamaha", text: "Created a TypeScript component library and snippet libraries to speed up development." },
    here: "Every component and all the content behind these pages.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  Python: {
    jobs: ["xyian", "media-capital"],
    example: { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
  },
  "C#": {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
  },
  Java: {
    jobs: ["yamaha"],
    example: { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
  },
  PHP: {
    jobs: ["bluon"],
    example: { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
  },
  React: {
    jobs: ["cpt", "xyian", "yamaha", "bluon", "ikaun", "media-capital", "freelance", "dd"],
    example: { job: "yamaha", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team." },
    here: "Every part of these pages, this popup included.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  "Next.js": {
    jobs: ["cpt", "xyian"],
    example: { job: "cpt", text: "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens, with device pairing and CI guards that block personal data from shipping." },
    here: "Builds every page ahead of time, so there is no server to wait for.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  "React Native": {
    jobs: ["bluon", "ikaun"],
    example: { job: "ikaun", text: "Delivered more than 30 features across React, React Native and .NET for a data-processing start-up." },
  },
  ".NET": {
    jobs: ["cpt", "ikaun"],
    example: { job: "ikaun", text: "Shipped a .NET web application with a React front end and migrated older applications from .NET Framework 3.5 and 4.8 to .NET 6." },
  },
  "Node.js": {
    jobs: ["bluon", "dd"],
    example: { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
  },
  Django: {
    jobs: ["xyian"],
    example: { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
  },
  FastAPI: {
    jobs: ["xyian"],
    example: { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
  },
  Flask: {
    jobs: ["media-capital"],
    example: { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
  },
  PostgreSQL: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
  },
  "REST APIs": {
    jobs: ["yamaha"],
    example: { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
  },
  Azure: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
  },
  Terraform: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
  },
  "GitHub Actions": {
    jobs: ["xyian"],
    example: { job: "xyian", text: "Delivered and maintained private SaaS products for payments, analytics, real-time dashboards and productivity, with GitHub Actions pipelines for automated testing and deployment." },
    here: "Builds and tests every change before it is merged.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  // Netlify: the XYIAN sites on the Portfolio page. BigQuery: the resume's Bluon entry.
  Netlify: { jobs: ["xyian"], projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"] },
  BigQuery: { jobs: ["bluon"] },
  GA4: {
    jobs: ["bluon"],
    example: { job: "bluon", text: "Designed user analytics with GA4 in React and React Native." },
  },
  "Web performance": {
    jobs: ["bluon"],
    example: { job: "bluon", text: "Redesigned pages for color-blind-safe contrast and faster loading." },
  },
  "AI-agent workflows": {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Designed and run the team's AI-agent engineering workflow: parallel coding agents working under written standards, required CI checks, code review and staged promotion from development to production." },
  },
  "Code review": {
    jobs: ["cpt", "xyian"],
    example: { job: "xyian", text: "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review." },
  },
  "Technical writing": {
    jobs: ["cpt", "xyian", "yamaha"],
    example: { job: "yamaha", text: "Published a set of VS Code extensions to the Marketplace, and wrote the wiki for components, practices and workflow." },
  },
  "Team leadership": {
    jobs: ["xyian", "yamaha", "bluon"],
    example: { job: "xyian", text: "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review." },
  },
  Mentoring: {
    jobs: ["yamaha"],
    example: { job: "yamaha", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team." },
  },
  Jira: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Wrote the team's engineering standards and architecture documentation and automated Jira reporting into Slack." },
  },

  // Named per job only in the Feb 2025 resume or on the WordPress site; Kyle approved using them on
  // 2026-12-23. That text lists names only, so there is no example sentence.
  JavaScript: { jobs: ["bluon", "ikaun", "media-capital", "dd"] },
  SQL: { jobs: ["bluon", "dd"] },
  HTML: { jobs: ["media-capital", "dd"], here: "This popup is a plain HTML dialog, no library." },
  "CSS / SCSS": { jobs: ["xyian", "ikaun", "dd"], here: "One set of sizes, one file per colour theme, and all of the motion." },
  "Redux Toolkit": { jobs: ["bluon"] },
  PrimeReact: { jobs: ["yamaha"], projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"] },
  MUI: { jobs: ["yamaha"] },
  "Tailwind CSS": { jobs: ["xyian"], here: "Places things on the page, such as these columns.", projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"] },
  MongoDB: { jobs: ["bluon"] },
  GCP: { jobs: ["bluon"] },
  Docker: { jobs: ["bluon", "media-capital"] },
  Kubernetes: { jobs: ["bluon"] },
  Linux: { jobs: ["media-capital", "dd"] },
  "Google Search Console": { jobs: ["bluon"] },
  Agile: { jobs: ["media-capital", "dd"] },
};
