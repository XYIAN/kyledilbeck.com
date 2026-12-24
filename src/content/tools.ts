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
  /** A file in content/samples: generic code written for the popup, never taken from a job. */
  sample?: string;
  /** Needs a cloud account, a cluster or Docker, so only its syntax was checked. The popup says so. */
  sampleNotRun?: true;
};

export const tools: Partial<Record<ToolName, Tool>> = {
  // From the released resume (XYIAN/Resume v2026.12) and site.ts.
  TypeScript: {
    jobs: ["cpt", "xyian", "yamaha"],
    example: { job: "yamaha", text: "Created a TypeScript component library and snippet libraries to speed up development." },
    here: "Every component and all the content behind these pages.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "typescript.ts",
  },
  Python: {
    jobs: ["xyian", "media-capital"],
    example: { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
    sample: "python.py",
  },
  "C#": {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "csharp.cs",
  },
  Java: {
    jobs: ["yamaha"],
    example: { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
    sample: "java.java",
  },
  PHP: {
    jobs: ["bluon"],
    example: { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
    sample: "php.php",
  },
  React: {
    jobs: ["cpt", "xyian", "yamaha", "bluon", "ikaun", "media-capital", "freelance", "dd"],
    example: { job: "yamaha", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team." },
    here: "Every part of these pages, this popup included.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "react.tsx",
  },
  "Next.js": {
    jobs: ["cpt", "xyian"],
    example: { job: "cpt", text: "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens, with device pairing and CI guards that block personal data from shipping." },
    here: "Builds every page ahead of time, so there is no server to wait for.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "nextjs.tsx",
  },
  "React Native": {
    jobs: ["bluon", "ikaun"],
    example: { job: "ikaun", text: "Delivered more than 30 features across React, React Native and .NET for a data-processing start-up." },
    sample: "react-native.tsx",
  },
  ".NET": {
    jobs: ["cpt", "ikaun"],
    example: { job: "ikaun", text: "Shipped a .NET web application with a React front end and migrated older applications from .NET Framework 3.5 and 4.8 to .NET 6." },
    sample: "dotnet.cs",
  },
  "Node.js": {
    jobs: ["bluon", "dd"],
    example: { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
    sample: "nodejs.mjs",
  },
  Django: {
    jobs: ["xyian"],
    example: { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
    sample: "django.py",
  },
  FastAPI: {
    jobs: ["xyian"],
    example: { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
    sample: "fastapi.py",
  },
  Flask: {
    jobs: ["media-capital"],
    example: { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
    sample: "flask.py",
  },
  PostgreSQL: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "postgresql.sql",
  },
  "REST APIs": {
    jobs: ["yamaha"],
    example: { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
    sample: "rest.http",
  },
  Azure: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "azure.sh",
    sampleNotRun: true,
  },
  Terraform: {
    jobs: ["cpt"],
    example: { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
    sample: "terraform.tf",
    sampleNotRun: true,
  },
  "GitHub Actions": {
    jobs: ["xyian"],
    example: { job: "xyian", text: "Delivered and maintained private SaaS products for payments, analytics, real-time dashboards and productivity, with GitHub Actions pipelines for automated testing and deployment." },
    here: "Builds and tests every change before it is merged.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
    sample: "github-actions.yaml",
    sampleNotRun: true,
  },
  // Netlify: the XYIAN sites on the Portfolio page. BigQuery: the resume's Bluon entry.
  Netlify: { jobs: ["xyian"], projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"], sample: "netlify.toml" },
  BigQuery: { jobs: ["bluon"], sample: "bigquery.sql", sampleNotRun: true },
  GA4: {
    jobs: ["bluon"],
    example: { job: "bluon", text: "Designed user analytics with GA4 in React and React Native." },
    sample: "ga4.js",
  },
  "Web performance": {
    jobs: ["bluon"],
    example: { job: "bluon", text: "Redesigned pages for color-blind-safe contrast and faster loading." },
    sample: "web-performance.html",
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
  JavaScript: { jobs: ["bluon", "ikaun", "media-capital", "dd"], sample: "javascript.js" },
  SQL: { jobs: ["bluon", "dd"], sample: "sql.sql" },
  HTML: { jobs: ["media-capital", "dd"], here: "This popup is a plain HTML dialog, no library.", sample: "html.html" },
  "CSS / SCSS": { jobs: ["xyian", "ikaun", "dd"], here: "One set of sizes, one file per colour theme, and all of the motion.", sample: "scss.scss" },
  "Redux Toolkit": { jobs: ["bluon"], sample: "redux-toolkit.ts" },
  PrimeReact: { jobs: ["yamaha"], projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"], sample: "primereact.tsx" },
  MUI: { jobs: ["yamaha"], sample: "mui.tsx" },
  "Tailwind CSS": { jobs: ["xyian"], here: "Places things on the page, such as these columns.", projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"], sample: "tailwind.html" },
  MongoDB: { jobs: ["bluon"], sample: "mongodb.js" },
  GCP: { jobs: ["bluon"], sample: "gcp.sh", sampleNotRun: true },
  Docker: { jobs: ["bluon", "media-capital"], sample: "docker.dockerfile", sampleNotRun: true },
  Kubernetes: { jobs: ["bluon"], sample: "kubernetes.yaml", sampleNotRun: true },
  Linux: { jobs: ["media-capital", "dd"], sample: "linux.sh" },
  "Google Search Console": { jobs: ["bluon"], sample: "search-console.xml" },
  Agile: { jobs: ["media-capital", "dd"] },

  // No job in any published text: a code sample now, example repositories later (Kyle, 2026-12-23).
  Express: { jobs: [], sample: "express.mjs" },
  AWS: { jobs: [], sample: "aws.mjs" },
};
